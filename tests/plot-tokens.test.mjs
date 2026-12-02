import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import assert from 'node:assert/strict';

import { renderSvg } from '../scripts/plot-tokens.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const records = [
  { commit: 'aaa1111', summary: { routerTokens: 809, alwaysOnTokens: 1109, skillBodyTokens: 3451, referenceTokens: 0 } },
  { commit: 'bbb2222', summary: { routerTokens: 882, alwaysOnTokens: 1235, skillBodyTokens: 4583, referenceTokens: 659 } },
];

test('renders a dependency-free SVG with one point per metric and record', () => {
  const svg = renderSvg(records);
  assert.match(svg, /^<svg/);
  assert.match(svg, /aitoolkit token footprint/);
  assert.match(svg, />Router</);
  assert.match(svg, />Skill bodies</);
  assert.match(svg, /aaa1111/);
  assert.match(svg, /bbb2222/);
  assert.equal((svg.match(/<circle /g) ?? []).length, records.length * 4);
});

test('handles a single record without dividing by zero', () => {
  const svg = renderSvg([records[0]]);
  assert.match(svg, /^<svg/);
  assert.equal((svg.match(/<circle /g) ?? []).length, 4);
});

test('writes an SVG from a JSONL history', () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'atk-plot-'));
  try {
    const history = path.join(dir, 'history.jsonl');
    const out = path.join(dir, 'chart.svg');
    writeFileSync(history, `${records.map((record) => JSON.stringify(record)).join('\n')}\n`);
    execFileSync(process.execPath, ['scripts/plot-tokens.mjs', '--history', history, '--out', out], {
      cwd: root,
      encoding: 'utf8',
    });
    assert.match(readFileSync(out, 'utf8'), /^<svg/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
