import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';

import { appendRecord, loadFixtures, prepare, report, runChecks } from '../evals/run.mjs';

test('loads eight unique fixtures', async () => {
  const fixtures = await loadFixtures();
  assert.equal(fixtures.length, 8);
  assert.equal(new Set(fixtures.map((fixture) => fixture.id)).size, 8);
  for (const fixture of fixtures) {
    assert.ok(fixture.prompt, `${fixture.id}: missing prompt`);
    assert.ok(fixture.checks.length > 0, `${fixture.id}: missing checks`);
  }
});

test('prepare writes files and initializes a git repository', async () => {
  const fixture = (await loadFixtures()).find((item) => item.id === 'feature-discount');
  const dir = mkdtempSync(path.join(tmpdir(), 'ak-eval-'));
  try {
    const prepared = await prepare(fixture, { agent: 'baseline', dir });
    assert.equal(prepared, dir);
    assert.ok(existsSync(path.join(dir, 'src/cart.js')));
    const log = execFileSync('git', ['log', '--oneline'], { cwd: dir, encoding: 'utf8' });
    assert.match(log, /fixture seed/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('prepare refuses a workspace inside the repository', async () => {
  const fixture = (await loadFixtures()).find((item) => item.id === 'feature-discount');
  await assert.rejects(
    () => prepare(fixture, { dir: path.resolve('evals/.work/inside-repo') }),
    /outside the agent-kit repository/,
  );
});

test('prepare with agent=kit installs the router and skills', async () => {
  const fixture = (await loadFixtures()).find((item) => item.id === 'feature-discount');
  const dir = mkdtempSync(path.join(tmpdir(), 'ak-eval-kit-'));
  try {
    const prepared = await prepare(fixture, { agent: 'kit', dir });
    assert.ok(existsSync(path.join(prepared, '.agent-kit/router.md')));
    assert.ok(existsSync(path.join(prepared, '.agents/skills/ak-task/SKILL.md')));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('runChecks handles file, response, and command checks', async () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'ak-eval-checks-'));
  try {
    writeFileSync(path.join(dir, 'a.txt'), 'hello\n');
    const fixture = {
      checks: [
        { name: 'exists', type: 'file-exists', path: 'a.txt' },
        { name: 'contains', type: 'file-contains', path: 'a.txt', text: 'hello' },
        { name: 'not', type: 'file-not-contains', path: 'a.txt', text: 'bye' },
        { name: 'response', type: 'response-contains', regex: '^ok$' },
        { name: 'command', type: 'command', args: [process.execPath, '-e', 'process.exit(0)'] },
      ],
    };
    const results = await runChecks(fixture, dir, 'ok');
    assert.deepEqual(results.map((result) => result.pass), [true, true, true, true, true]);

    const failing = await runChecks(
      { checks: [{ name: 'missing', type: 'file-exists', path: 'missing.txt' }] },
      dir,
      '',
    );
    assert.equal(failing[0].pass, false);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('appendRecord and report aggregate pass rate and median tokens', async () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'ak-eval-report-'));
  try {
    const file = path.join(dir, 'runs.jsonl');
    await appendRecord(
      { fixture: 'x', agent: 'kit', passed: true, status: 0, timedOut: false, tokens: { input: 100, output: 10 }, toolCalls: 2, checks: [{ pass: true }] },
      file,
    );
    await appendRecord(
      { fixture: 'x', agent: 'kit', passed: false, status: 0, timedOut: false, tokens: { input: 300, output: 30 }, toolCalls: 4, checks: [{ pass: false }] },
      file,
    );
    await appendRecord(
      { fixture: 'x', agent: 'kit', passed: false, status: 143, timedOut: true, tokens: { input: 1000, output: 100 }, toolCalls: 9, checks: [{ pass: false }] },
      file,
    );
    const rows = await report(file);
    assert.equal(rows.length, 1);
    assert.equal(rows[0].runs, 3);
    assert.equal(rows[0].completed, 2);
    assert.equal(rows[0].timeouts, 1);
    assert.equal(rows[0].passRate, 0.5);
    assert.equal(rows[0].checksRate, 1 / 3);
    assert.equal(rows[0].medianInput, 200);
    assert.equal(rows[0].medianOutput, 20);
    assert.equal(rows[0].medianToolCalls, 3);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
