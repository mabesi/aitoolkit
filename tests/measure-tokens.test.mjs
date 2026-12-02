import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import assert from 'node:assert/strict';

import { measure, toCsv } from '../scripts/measure-tokens.mjs';

const script = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../scripts/measure-tokens.mjs',
);

test('measures the shipped agent-facing surface', async () => {
  const record = await measure();
  assert.equal(record.schema, 1);
  assert.equal(record.summary.skills, 8);
  assert.ok(record.summary.routerTokens > 0);
  assert.ok(record.summary.routerTokens <= 900);
  assert.equal(
    record.summary.alwaysOnTokens,
    record.summary.routerTokens + record.summary.skillMetaTokens,
  );
  assert.equal(record.summary.overHardLimit, 0);
  assert.equal(
    record.summary.skillBodyTokens,
    record.skills.reduce((sum, skill) => sum + skill.tokens, 0),
  );
  for (const skill of record.skills) {
    assert.ok(skill.tokens > 0);
    assert.ok(skill.tokens <= 1500, `${skill.id} over soft budget`);
    assert.match(skill.id, /^atk-/);
  }
});

test('csv export has a stable header and one row', async () => {
  const csv = toCsv(await measure());
  const [header, row, ...rest] = csv.trim().split('\n');
  assert.match(header, /^timestamp,commit,branch,dirty,version,skills,/);
  assert.equal(header.split(',').length, row.split(',').length);
  assert.equal(rest.length, 0);
});

test('append writes one record and --if-changed avoids duplicates', () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'atk-tokens-'));
  try {
    const history = path.join(dir, 'history.jsonl');
    const run = () =>
      spawnSync(process.execPath, [script, '--append', '--if-changed', '--history', history], {
        encoding: 'utf8',
      });

    const first = run();
    assert.equal(first.status, 0, first.stderr);
    const second = run();
    assert.equal(second.status, 0, second.stderr);
    assert.match(second.stderr, /skipped \(unchanged\)/);

    const lines = readFileSync(history, 'utf8').trim().split('\n');
    assert.equal(lines.length, 1);
    const record = JSON.parse(lines[0]);
    assert.equal(record.schema, 1);
    assert.ok(record.summary.routerTokens > 0);
    assert.ok(record.timestamp);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
