#!/usr/bin/env node
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const VERIFICATION_SCHEMA = 1;
export const CONFIG_PATH = '.agent-kit/verify.json';
export const EVIDENCE_PATH = '.agent-kit/verification.json';
export const REPORT_PATH = '.agent-kit/state/VERIFICATION.md';
const DEFAULT_TIMEOUT_MS = 120_000;
const DEFAULT_LEVEL = 2;

function normalizeConfig(raw) {
  if (!raw || typeof raw !== 'object') {
    throw new Error('verify.json must be an object');
  }
  const timeoutMs =
    Number.isInteger(raw.timeoutMs) && raw.timeoutMs > 0 ? raw.timeoutMs : DEFAULT_TIMEOUT_MS;
  const hookLevel =
    Number.isInteger(raw.hookLevel) && raw.hookLevel >= 0 && raw.hookLevel <= 3
      ? raw.hookLevel
      : DEFAULT_LEVEL;
  const entries = [];
  if (Array.isArray(raw.checks)) {
    for (const item of raw.checks) {
      if (!item || typeof item !== 'object') {
        throw new Error('each check must be an object');
      }
      entries.push({
        name: item.name,
        command: item.command,
        timeoutMs: item.timeoutMs ?? timeoutMs,
        level: item.level ?? DEFAULT_LEVEL,
      });
    }
  } else if (raw.checks && typeof raw.checks === 'object') {
    for (const [name, value] of Object.entries(raw.checks)) {
      entries.push({
        name,
        command: typeof value === 'string' ? value : value?.command,
        timeoutMs: typeof value === 'object' ? value?.timeoutMs ?? timeoutMs : timeoutMs,
        level: typeof value === 'object' ? value?.level ?? DEFAULT_LEVEL : DEFAULT_LEVEL,
      });
    }
  } else {
    throw new Error('checks must be an object or an array');
  }

  const checks = entries.map((entry) => {
    const name = String(entry.name ?? '').trim();
    const command = String(entry.command ?? '').trim();
    if (!name || !command) {
      throw new Error('every check needs a name and a command');
    }
    if (!Number.isInteger(entry.timeoutMs) || entry.timeoutMs <= 0) {
      throw new Error(`check "${name}" has an invalid timeoutMs`);
    }
    if (!Number.isInteger(entry.level) || entry.level < 1 || entry.level > 3) {
      throw new Error(`check "${name}" has an invalid level`);
    }
    return { name, command, timeoutMs: entry.timeoutMs, level: entry.level };
  });

  if (checks.length === 0) {
    throw new Error('no checks configured');
  }
  return { timeoutMs, hookLevel, checks };
}

export async function loadConfig(root = process.cwd()) {
  const file = path.join(root, CONFIG_PATH);
  if (!existsSync(file)) {
    throw new Error(
      `missing ${CONFIG_PATH}; add {"checks":{"test":"npm test"}}`,
    );
  }
  let raw;
  try {
    raw = JSON.parse(await readFile(file, 'utf8'));
  } catch (error) {
    throw new Error(`${CONFIG_PATH} is not valid JSON: ${error.message}`);
  }
  return normalizeConfig(raw);
}

function shellCommand(command) {
  return process.platform === 'win32'
    ? { file: 'cmd.exe', args: ['/d', '/s', '/c', command] }
    : { file: '/bin/sh', args: ['-c', command] };
}

function runCheck(check, root) {
  const started = Date.now();
  const { file, args } = shellCommand(check.command);
  const run = spawnSync(file, args, {
    cwd: root,
    encoding: 'utf8',
    timeout: check.timeoutMs,
    maxBuffer: 10 * 1024 * 1024,
  });
  const durationMs = Date.now() - started;
  const timedOut =
    run.error?.code === 'ETIMEDOUT' ||
    (run.signal === 'SIGTERM' && durationMs >= check.timeoutMs - 100);
  const stdout = run.stdout ?? '';
  const stderr = run.stderr ?? '';
  const digest = createHash('sha256').update(stdout).update(stderr).digest('hex');
  return {
    name: check.name,
    command: check.command,
    ok: !timedOut && run.status === 0,
    exitCode: run.status ?? (timedOut ? 124 : 1),
    timedOut,
    durationMs,
    digest,
    stdoutBytes: Buffer.byteLength(stdout),
    stderrBytes: Buffer.byteLength(stderr),
  };
}

function renderReport(evidence) {
  const lines = [
    '# Verification',
    '',
    `Generated: ${evidence.generatedAt}`,
    `Result: ${evidence.ok ? 'PASS' : 'FAIL'}`,
    '',
    '| Check | Result | Duration | Digest |',
    '|---|---|---:|---|',
  ];
  for (const check of evidence.checks) {
    lines.push(
      `| ${check.name} | ${check.ok ? 'PASS' : 'FAIL'} | ${check.durationMs} ms | \`${check.digest.slice(0, 12)}\` |`,
    );
  }
  if (evidence.skipped.length > 0) {
    lines.push('');
    lines.push(
      `Skipped by level: ${evidence.skipped.map((item) => `${item.name} (${item.level})`).join(', ')}`,
    );
  }
  lines.push('');
  lines.push('Evidence is a digest only; command output is not stored.');
  return `${lines.join('\n')}\n`;
}

export async function runVerify(root = process.cwd(), { config, level } = {}) {
  const resolved = config ?? (await loadConfig(root));
  const requested =
    Number.isInteger(level) && level >= 0 && level <= 3 ? level : resolved.hookLevel ?? DEFAULT_LEVEL;
  const selected = resolved.checks.filter((check) => check.level <= requested);
  const skipped = resolved.checks
    .filter((check) => check.level > requested)
    .map((check) => ({ name: check.name, level: check.level }));
  const checks = selected.map((check) => runCheck(check, root));
  const passed = checks.filter((check) => check.ok).length;
  const evidence = {
    schema: VERIFICATION_SCHEMA,
    generatedAt: new Date().toISOString(),
    level: requested,
    ok: passed === checks.length,
    checks,
    skipped,
    summary: {
      total: checks.length,
      passed,
      failed: checks.length - passed,
      skipped: skipped.length,
    },
  };
  await mkdir(path.join(root, '.agent-kit/state'), { recursive: true });
  await writeFile(
    path.join(root, EVIDENCE_PATH),
    `${JSON.stringify(evidence, null, 2)}\n`,
    'utf8',
  );
  await writeFile(path.join(root, REPORT_PATH), renderReport(evidence), 'utf8');
  return evidence;
}

async function main(argv) {
  const json = argv.includes('--json');
  const quiet = argv.includes('--quiet');
  const levelIndex = argv.indexOf('--level');
  const level = levelIndex >= 0 ? Number.parseInt(argv[levelIndex + 1], 10) : undefined;
  let evidence;
  try {
    evidence = await runVerify(process.cwd(), { level });
  } catch (error) {
    process.stderr.write(`agent-kit verify: ${error.message}\n`);
    return 2;
  }
  if (json) {
    process.stdout.write(`${JSON.stringify(evidence, null, 2)}\n`);
  } else if (!quiet) {
    for (const check of evidence.checks) {
      process.stdout.write(
        `${check.ok ? 'PASS' : 'FAIL'} ${check.name} (${check.durationMs} ms)\n`,
      );
    }
    process.stdout.write(
      `${evidence.ok ? 'PASS' : 'FAIL'} verification: ` +
        `${evidence.summary.passed}/${evidence.summary.total}` +
        (evidence.summary.skipped > 0 ? ` (${evidence.summary.skipped} skipped)` : '') +
        ` at level ${evidence.level}\n`,
    );
  }
  return evidence.ok ? 0 : 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).then(
    (code) => process.exit(code),
    (error) => {
      process.stderr.write(`${error.stack ?? error.message}\n`);
      process.exit(1);
    },
  );
}
