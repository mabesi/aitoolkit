import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import assert from 'node:assert/strict';

import { filterOutput } from '../templates/scripts/shrink-output.mjs';

const script = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../templates/scripts/shrink-output.mjs',
);

test('drops passing noise and keeps a failure with context', () => {
  const input = [
    '> project@1.0.0 test',
    'PASS tests/a.test.js',
    '✓ works (2 ms)',
    'PASS tests/b.test.js',
    'FAIL tests/c.test.js',
    '  ● payment retries',
    '    Expected: 1',
    '    Received: 2',
    '      at tests/c.test.js:12:3',
    'Tests: 1 failed, 2 passed, 3 total',
  ].join('\n');

  const result = filterOutput(input);
  assert.match(result.text, /FAIL tests\/c\.test\.js/);
  assert.match(result.text, /Expected: 1/);
  assert.match(result.text, /1 failed/);
  assert.doesNotMatch(result.text, /✓ works/);
});

test('reports omitted lines for a mostly noise-free log', () => {
  const input = Array.from({ length: 300 }, (_, i) => `line ${i}`).join('\n');
  const result = filterOutput(input);
  assert.ok(result.keptLines < result.totalLines);
  assert.ok(result.omittedLines > 0);
});

test('caps high-signal output and reports omitted lines', () => {
  const input = Array.from({ length: 300 }, (_, i) => `ERROR line ${i}`).join('\n');
  const result = filterOutput(input, { maxLines: 40 });
  assert.ok(result.keptLines <= 42);
  assert.match(result.text, /line\(s\) omitted/);
});

test('CLI preserves the child exit code and filters stdout', () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'atk-shrink-'));
  try {
    const code = [
      "console.log('PASS a')",
      "console.log('PASS b')",
      "console.log('FAIL real problem')",
      "console.log('Tests: 1 failed, 2 passed')",
      'process.exit(1)',
    ].join(';');
    const run = spawnSync(process.execPath, [script, '--max-lines', '30', '--', process.execPath, '-e', code], {
      cwd: dir,
      encoding: 'utf8',
    });
    assert.equal(run.status, 1);
    assert.match(run.stdout, /FAIL real problem/);
    assert.doesNotMatch(run.stdout, /PASS a/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('CLI raw mode prints everything', () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'atk-shrink-'));
  try {
    const code = "console.log('PASS a'); console.log('plain line')";
    const run = spawnSync(process.execPath, [script, '--raw', '--', process.execPath, '-e', code], {
      cwd: dir,
      encoding: 'utf8',
    });
    assert.equal(run.status, 0);
    assert.match(run.stdout, /PASS a/);
    assert.match(run.stdout, /plain line/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
