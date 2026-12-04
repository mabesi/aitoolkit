import { execFileSync, spawnSync } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import assert from 'node:assert/strict';

import {
  changedSummary,
  detectLevel,
  EVIDENCE_PATH,
  HISTORY_PATH,
  REPORT_PATH,
  loadConfig,
  runVerify,
} from '../templates/scripts/verify.mjs';
import { hookPath, installHook, removeHook } from '../lib/hook.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const cli = path.join(root, 'bin/cli.mjs');

function workspace(config) {
  const dir = mkdtempSync(path.join(tmpdir(), 'ks-verify-'));
  mkdirSync(path.join(dir, '.kitskill'), { recursive: true });
  if (config) {
    writeFileSync(path.join(dir, '.kitskill/verify.json'), JSON.stringify(config));
  }
  return dir;
}

test('verify appends one history entry per run', async () => {
  const dir = workspace({
    checks: {
      pass: 'node -e "process.exit(0)"',
      fail: 'node -e "process.exit(1)"',
    },
  });

  const first = await runVerify(dir, { level: 2 });
  assert.equal(first.ok, false);
  await runVerify(dir, { level: 1 });

  const entries = readFileSync(path.join(dir, HISTORY_PATH), 'utf8')
    .trim()
    .split('\n')
    .map((line) => JSON.parse(line));

  assert.equal(entries.length, 2);
  assert.equal(entries[0].ok, false);
  assert.deepEqual(entries[0].failed, ['fail']);
  assert.deepEqual(entries[0].decisionProblems, []);
  assert.equal(entries[1].level, 1);
  assert.equal(entries[1].ok, true);
});

test('verify runs checks and writes digest-only evidence', async () => {
  const dir = workspace({
    checks: {
      pass: 'node -e "console.log(\'ok\')"',
      slow: 'node -e "process.exit(0)"',
    },
  });
  try {
    const evidence = await runVerify(dir);
    assert.equal(evidence.ok, true);
    assert.equal(evidence.summary.total, 2);
    assert.ok(existsSync(path.join(dir, EVIDENCE_PATH)));
    assert.ok(existsSync(path.join(dir, REPORT_PATH)));
    const stored = JSON.parse(readFileSync(path.join(dir, EVIDENCE_PATH), 'utf8'));
    assert.equal(stored.ok, true);
    assert.equal(stored.checks[0].digest.length, 64);
    assert.equal(stored.checks[0].stdout, undefined);
    assert.doesNotMatch(JSON.stringify(stored), /ok\\n/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('verify fails closed and records the exit code', async () => {
  const dir = workspace({
    checks: { bad: 'node -e "process.exit(7)"', good: 'node -e "process.exit(0)"' },
  });
  try {
    const evidence = await runVerify(dir);
    assert.equal(evidence.ok, false);
    assert.equal(evidence.summary.failed, 1);
    const bad = evidence.checks.find((check) => check.name === 'bad');
    assert.equal(bad.ok, false);
    assert.equal(bad.exitCode, 7);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('verify respects levels and the configured hook level', async () => {
  const dir = workspace({
    hookLevel: 1,
    checks: {
      fast: { command: 'node -e "process.exit(0)"', level: 1 },
      full: { command: 'node -e "process.exit(0)"', level: 3 },
    },
  });
  try {
    const defaultRun = await runVerify(dir);
    assert.equal(defaultRun.level, 1);
    assert.equal(defaultRun.summary.total, 1);
    assert.equal(defaultRun.summary.skipped, 1);
    assert.equal(defaultRun.skipped[0].name, 'full');

    const full = await runVerify(dir, { level: 3 });
    assert.equal(full.summary.total, 2);
    assert.equal(full.summary.skipped, 0);

    const zero = await runVerify(dir, { level: 0 });
    assert.equal(zero.summary.total, 0);
    assert.equal(zero.ok, true);

    const cliRun = spawnSync(process.execPath, [cli, 'verify', '--level', '3'], {
      cwd: dir,
      encoding: 'utf8',
    });
    assert.equal(cliRun.status, 0);
    assert.match(cliRun.stdout, /at level 3/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('detectLevel uses diff size and sensitive paths', () => {
  assert.equal(detectLevel({ files: 0, lines: 0, paths: [] }), 0);
  assert.equal(detectLevel({ files: 1, lines: 5, paths: ['src/a.js'] }), 1);
  assert.equal(detectLevel({ files: 1, lines: 50, paths: ['src/a.js'] }), 2);
  assert.equal(detectLevel({ files: 1, lines: 5, paths: ['src/auth/login.js'] }), 3);
  assert.equal(detectLevel({ files: 1, lines: 5, paths: ['openapi.json'] }), 3);
  assert.equal(detectLevel({ files: 1, lines: 5, paths: ['.kitskill/router.md'] }), 1);
});

test('changedSummary reads a git working tree and returns null outside git', () => {
  const dir = workspace(null);
  try {
    assert.equal(changedSummary(dir), null);
    execFileSync('git', ['init', '-q'], { cwd: dir });
    execFileSync('git', ['config', 'user.email', 'test@example.com'], { cwd: dir });
    execFileSync('git', ['config', 'user.name', 'Test'], { cwd: dir });
    writeFileSync(path.join(dir, 'a.js'), 'const a = 1;\n');
    execFileSync('git', ['add', '-A'], { cwd: dir });
    execFileSync('git', ['commit', '-q', '-m', 'seed'], { cwd: dir });
    writeFileSync(path.join(dir, 'a.js'), 'const a = 2;\n');
    const summary = changedSummary(dir);
    assert.equal(summary.files, 1);
    assert.ok(summary.lines >= 1);
    assert.equal(detectLevel(summary), 1);
    writeFileSync(path.join(dir, 'auth.js'), 'export const auth = true;\n');
    const sensitive = changedSummary(dir);
    assert.ok(sensitive.paths.some((file) => file.includes('auth')));
    assert.equal(detectLevel(sensitive), 3);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('runVerify with hookLevel auto picks the diff level', async () => {
  const dir = workspace({
    hookLevel: 'auto',
    checks: {
      fast: { command: 'node -e "process.exit(0)"', level: 1 },
      full: { command: 'node -e "process.exit(0)"', level: 3 },
    },
  });
  try {
    execFileSync('git', ['init', '-q'], { cwd: dir });
    execFileSync('git', ['config', 'user.email', 'test@example.com'], { cwd: dir });
    execFileSync('git', ['config', 'user.name', 'Test'], { cwd: dir });
    writeFileSync(path.join(dir, 'a.js'), 'const a = 1;\n');
    execFileSync('git', ['add', '-A'], { cwd: dir });
    execFileSync('git', ['commit', '-q', '-m', 'seed'], { cwd: dir });
    writeFileSync(path.join(dir, 'a.js'), 'const a = 2;\n');
    const evidence = await runVerify(dir);
    assert.equal(evidence.level, 1);
    assert.equal(evidence.levelSource, 'auto');
    assert.equal(evidence.summary.total, 1);
    assert.equal(evidence.summary.skipped, 1);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('verify rejects missing or empty configuration', async () => {
  const missing = workspace(null);
  const empty = workspace({ checks: {} });
  try {
    await assert.rejects(() => loadConfig(missing), /missing \.kitskill\/verify\.json/);
    await assert.rejects(() => loadConfig(empty), /no checks configured/);
  } finally {
    rmSync(missing, { recursive: true, force: true });
    rmSync(empty, { recursive: true, force: true });
  }
});

test('the CLI exits non-zero when a check fails', () => {
  const dir = workspace({ checks: { bad: 'node -e "process.exit(4)"' } });
  try {
    const run = spawnSync(process.execPath, [cli, 'verify'], { cwd: dir, encoding: 'utf8' });
    assert.equal(run.status, 1);
    assert.match(run.stdout, /FAIL bad/);
    const missing = spawnSync(process.execPath, [cli, 'verify'], {
      cwd: mkdtempSync(path.join(tmpdir(), 'ks-verify-empty-')),
      encoding: 'utf8',
    });
    assert.equal(missing.status, 2);
    assert.match(missing.stderr, /missing \.kitskill\/verify\.json/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('the pre-commit hook is managed, idempotent, and removable', async () => {
  const dir = workspace({ checks: { test: 'node -e "process.exit(0)"' } });
  execFileSync('git', ['init', '-q'], { cwd: dir });
  try {
    const installed = await installHook(dir);
    assert.equal(installed.path, hookPath(dir));
    const text = readFileSync(installed.path, 'utf8');
    assert.match(text, /managed by kitskill verify/);
    assert.ok(statSync(installed.path).mode & 0o111);
    await installHook(dir);
    assert.match(readFileSync(installed.path, 'utf8'), /node \.kitskill\/scripts\/verify\.mjs/);
    const removed = await removeHook(dir);
    assert.equal(removed.removed, true);
    assert.equal(existsSync(installed.path), false);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('a foreign pre-commit hook is preserved unless forced', async () => {
  const dir = workspace({ checks: { test: 'node -e "process.exit(0)"' } });
  execFileSync('git', ['init', '-q'], { cwd: dir });
  const hook = hookPath(dir);
  mkdirSync(path.dirname(hook), { recursive: true });
  writeFileSync(hook, '#!/bin/sh\necho custom\n');
  try {
    await assert.rejects(() => installHook(dir), /not managed by kitskill/);
    const forced = await installHook(dir, { force: true });
    assert.ok(forced.backup);
    assert.match(readFileSync(forced.backup, 'utf8'), /echo custom/);
    assert.match(readFileSync(hook, 'utf8'), /managed by kitskill verify/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
