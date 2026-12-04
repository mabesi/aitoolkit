#!/usr/bin/env node
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { mkdir, readFile, writeFile, appendFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { auditDecisions, matchGlob } from './decisions.mjs';

export const VERIFICATION_SCHEMA = 1;
export const CONFIG_PATH = '.kitskill/verify.json';
export const EVIDENCE_PATH = '.kitskill/verification.json';
export const REPORT_PATH = '.kitskill/state/VERIFICATION.md';
export const HISTORY_PATH = '.kitskill/state/verify-history.jsonl';
const DEFAULT_TIMEOUT_MS = 120_000;
const DEFAULT_LEVEL = 2;
const NORMAL_LEVEL = 2;
const DECISION_LEVEL = 2;
const SENSITIVE_PATH = /(^|\/)(auth|authz|security|payment|billing|migrations?|schema|openapi|secrets?|\.env)(\/|\.|$)/i;
const IGNORED_PATH = /(^|\/)(\.kitskill|\.agents|\.opencode|\.claude)\//;
const IGNORED_FILE = /^(AGENTS\.md|CLAUDE\.md|opencode\.jsonc?)$/;

function isIgnored(file) {
  return IGNORED_PATH.test(file) || IGNORED_FILE.test(file);
}

function normalizeConfig(raw) {
  if (!raw || typeof raw !== 'object') {
    throw new Error('verify.json must be an object');
  }
  const timeoutMs =
    Number.isInteger(raw.timeoutMs) && raw.timeoutMs > 0 ? raw.timeoutMs : DEFAULT_TIMEOUT_MS;
  const hookLevel =
    raw.hookLevel === 'auto' ||
    (Number.isInteger(raw.hookLevel) && raw.hookLevel >= 0 && raw.hookLevel <= 3)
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
  return { timeoutMs, hookLevel, checks, decisionGate: raw.decisionGate !== false };
}

function gitOutput(root, args) {
  const run = spawnSync('git', args, { cwd: root, encoding: 'utf8' });
  return run.status === 0 ? run.stdout : null;
}

export function changedSummary(root = process.cwd()) {
  const status = gitOutput(root, ['status', '--porcelain']);
  if (status === null) return null;
  const files = new Set();
  let lines = 0;
  const numstat = gitOutput(root, ['diff', '--numstat', 'HEAD']);
  if (numstat !== null) {
    for (const row of numstat.split('\n')) {
      const [added, removed, file] = row.split('\t');
      if (!file || isIgnored(file)) continue;
      files.add(file);
      lines += (Number(added) || 0) + (Number(removed) || 0);
    }
  }
  for (const row of status.split('\n')) {
    if (!row.startsWith('?? ')) continue;
    const file = row.slice(3).trim();
    if (!file || isIgnored(file)) continue;
    files.add(file);
    try {
      lines += readFileSync(path.join(root, file), 'utf8').split('\n').length;
    } catch {
      lines += 1;
    }
  }
  return { files: files.size, lines, paths: [...files] };
}

export function detectLevel(summary) {
  if (!summary || summary.files === 0) return 0;
  if (summary.paths.some((file) => SENSITIVE_PATH.test(file))) return 3;
  if (summary.files <= 1 && summary.lines <= 20) return 1;
  return NORMAL_LEVEL;
}

export function staleDecisionProblems(root, changedPaths, decisions) {
  const problems = [];
  for (const decision of decisions) {
    if (!decision.appliesTo || decision.appliesTo.length === 0) continue;
    if (/^superseded/i.test(decision.status ?? '')) continue;
    const matched = changedPaths.filter((file) =>
      decision.appliesTo.some((glob) => matchGlob(glob, file)),
    );
    if (matched.length === 0) continue;
    const newest = matched.reduce((value, file) => {
      try {
        return Math.max(value, statSync(path.join(root, file)).mtimeMs);
      } catch {
        return value;
      }
    }, 0);
    let recordTime = 0;
    try {
      recordTime = statSync(path.join(root, decision.file)).mtimeMs;
    } catch {
      recordTime = 0;
    }
    if (recordTime < newest) {
      problems.push(
        `${decision.id} applies to ${matched.join(', ')} and is older than the change; ` +
          'supersede it or re-affirm it',
      );
    }
  }
  return problems;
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
    `Level: ${evidence.level} (${evidence.levelSource})`,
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
  if (evidence.decisionProblems?.length > 0) {
    lines.push('');
    for (const problem of evidence.decisionProblems) {
      lines.push(`- decision record: ${problem}`);
    }
  }
  lines.push('');
  lines.push('Evidence is a digest only; command output is not stored.');
  return `${lines.join('\n')}\n`;
}

export async function runVerify(root = process.cwd(), { config, level } = {}) {
  const resolved = config ?? (await loadConfig(root));
  let requested;
  let levelSource = 'explicit';
  if (level === 'auto' || (level === undefined && resolved.hookLevel === 'auto')) {
    const summary = changedSummary(root);
    requested = detectLevel(summary);
    levelSource = 'auto';
    if (summary === null) {
      requested = resolved.hookLevel === 'auto' ? DEFAULT_LEVEL : resolved.hookLevel;
      levelSource = 'fallback';
    }
  } else if (Number.isInteger(level) && level >= 0 && level <= 3) {
    requested = level;
  } else {
    requested = resolved.hookLevel ?? DEFAULT_LEVEL;
    levelSource = 'config';
  }
  const selected = resolved.checks.filter((check) => check.level <= requested);
  const skipped = resolved.checks
    .filter((check) => check.level > requested)
    .map((check) => ({ name: check.name, level: check.level }));

  const audit = await auditDecisions(root);

  if (resolved.decisionGate && DECISION_LEVEL <= requested) {
    const summaryNow = changedSummary(root);
    const changedPaths = summaryNow?.paths ?? [];
    audit.problems.push(...staleDecisionProblems(root, changedPaths, audit.decisions));
  }

  let decisionCheck = null;
  if (audit.applicable) {
    if (DECISION_LEVEL <= requested) {
      decisionCheck = {
        name: 'decisions',
        command: 'decision audit',
        ok: audit.problems.length === 0,
        exitCode: audit.problems.length === 0 ? 0 : 1,
        timedOut: false,
        durationMs: 0,
        digest: createHash('sha256').update(audit.problems.join('\n')).digest('hex'),
        stdoutBytes: 0,
        stderrBytes: 0,
      };
    } else {
      skipped.push({ name: 'decisions', level: DECISION_LEVEL });
    }
  }

  const checks = selected.map((check) => runCheck(check, root));
  if (decisionCheck) checks.push(decisionCheck);
  const passed = checks.filter((check) => check.ok).length;
  const evidence = {
    schema: VERIFICATION_SCHEMA,
    generatedAt: new Date().toISOString(),
    level: requested,
    levelSource,
    ok: passed === checks.length,
    checks,
    skipped,
    decisionProblems: audit.problems,
    summary: {
      total: checks.length,
      passed,
      failed: checks.length - passed,
      skipped: skipped.length,
    },
  };
  await mkdir(path.join(root, '.kitskill/state'), { recursive: true });
  await writeFile(
    path.join(root, EVIDENCE_PATH),
    `${JSON.stringify(evidence, null, 2)}\n`,
    'utf8',
  );
  await writeFile(path.join(root, REPORT_PATH), renderReport(evidence), 'utf8');
  await appendFile(
    path.join(root, HISTORY_PATH),
    `${JSON.stringify({
      at: evidence.generatedAt,
      level: evidence.level,
      levelSource: evidence.levelSource,
      ok: evidence.ok,
      failed: evidence.checks.filter((check) => !check.ok).map((check) => check.name),
      decisionProblems: evidence.decisionProblems,
    })}\n`,
    'utf8',
  );
  return evidence;
}

async function main(argv) {
  const json = argv.includes('--json');
  const quiet = argv.includes('--quiet');
  const levelIndex = argv.indexOf('--level');
  const levelValue = levelIndex >= 0 ? argv[levelIndex + 1] : undefined;
  const level =
    levelValue === 'auto'
      ? 'auto'
      : levelValue === undefined
        ? undefined
        : Number.parseInt(levelValue, 10);
  let evidence;
  try {
    evidence = await runVerify(process.cwd(), { level });
  } catch (error) {
    process.stderr.write(`kitskill verify: ${error.message}\n`);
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
