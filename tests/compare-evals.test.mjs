import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import assert from 'node:assert/strict';

import {
  compareSummaries,
  renderCsv,
  renderTable,
  summarizeRecords,
} from '../scripts/compare-evals.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function record(overrides) {
  return {
    fixture: 'x',
    agent: 'kit',
    status: 0,
    timedOut: false,
    passed: true,
    tokens: { input: 100, output: 10 },
    toolCalls: 2,
    checks: [{ pass: true }],
    ...overrides,
  };
}

test('summarizeRecords separates completed runs from timeouts', () => {
  const rows = summarizeRecords([
    record({}),
    record({ tokens: { input: 300, output: 30 }, toolCalls: 4 }),
    record({ status: 143, timedOut: true, passed: false, tokens: { input: 1000, output: 100 }, checks: [{ pass: false }] }),
  ]);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].completed, 2);
  assert.equal(rows[0].timeouts, 1);
  assert.equal(rows[0].passRate, 1);
  assert.equal(rows[0].checksRate, 2 / 3);
  assert.equal(rows[0].medianInput, 200);
  assert.equal(rows[0].medianTools, 3);
});

test('compareSummaries reports pass rate and input delta', () => {
  const before = summarizeRecords([record({}), record({})]);
  const after = summarizeRecords([record({ tokens: { input: 200, output: 20 } })]);
  const rows = compareSummaries(before, after);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].fixture, 'x');
  assert.equal(rows[0].inputDelta, 1);
  assert.match(renderTable(rows), /fixture\tagent/);
  assert.match(renderCsv(rows), /^fixture,agent,before_pass_rate/);
});

test('CLI compares two JSONL batches', () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'atk-compare-'));
  try {
    const a = path.join(dir, 'a.jsonl');
    const b = path.join(dir, 'b.jsonl');
    writeFileSync(a, `${JSON.stringify(record({}))}\n`);
    writeFileSync(b, `${JSON.stringify(record({ tokens: { input: 200, output: 20 } }))}\n`);
    const out = execFileSync(process.execPath, ['scripts/compare-evals.mjs', a, b], {
      cwd: root,
      encoding: 'utf8',
    });
    assert.match(out, /100%/);
    assert.match(out, /100\.0%/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
