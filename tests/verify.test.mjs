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
  EVIDENCE_PATH,
  REPORT_PATH,
  loadConfig,
  runVerify,
} from '../templates/scripts/verify.mjs';
import { hookPath, installHook, removeHook } from '../lib/hook.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const cli = path.join(root, 'bin/cli.mjs');

function workspace(config) {
  const dir = mkdtempSync(path.join(tmpdir(), 'ak-verify-'));
  mkdirSync(path.join(dir, '.agent-kit'), { recursive: true });
  if (config) {
    writeFileSync(path.join(dir, '.agent-kit/verify.json'), JSON.stringify(config));
  }
  return dir;
}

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

test('verify rejects missing or empty configuration', async () => {
  const missing = workspace(null);
  const empty = workspace({ checks: {} });
  try {
    await assert.rejects(() => loadConfig(missing), /missing \.agent-kit\/verify\.json/);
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
      cwd: mkdtempSync(path.join(tmpdir(), 'ak-verify-empty-')),
      encoding: 'utf8',
    });
    assert.equal(missing.status, 2);
    assert.match(missing.stderr, /missing \.agent-kit\/verify\.json/);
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
    assert.match(text, /managed by agent-kit verify/);
    assert.ok(statSync(installed.path).mode & 0o111);
    await installHook(dir);
    assert.match(readFileSync(installed.path, 'utf8'), /node \.agent-kit\/scripts\/verify\.mjs/);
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
    await assert.rejects(() => installHook(dir), /not managed by agent-kit/);
    const forced = await installHook(dir, { force: true });
    assert.ok(forced.backup);
    assert.match(readFileSync(forced.backup, 'utf8'), /echo custom/);
    assert.match(readFileSync(hook, 'utf8'), /managed by agent-kit verify/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
