#!/usr/bin/env node
// Routing precision/recall report over the `route-*` fixtures.
//
// Each fixture declares `expectedSkills`. A run's predicted set is the union of
// skill tool calls and direct SKILL.md reads (basename without extension).
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const fixturesDir = path.join(root, 'evals/fixtures');
const recordsFile = path.join(root, 'project/measurements/eval-runs.jsonl');

export async function loadRoutingFixtures() {
  const files = (await readdir(fixturesDir)).filter((file) => file.startsWith('route-') && file.endsWith('.mjs'));
  const fixtures = [];
  for (const file of files) {
    const mod = await import(pathToFileURL(path.join(fixturesDir, file)).href);
    fixtures.push(mod.default);
  }
  return fixtures;
}

export function predictedSkills(record) {
  const names = new Set();
  for (const skill of record.skillCalls ?? []) names.add(skill);
  for (const read of record.skillReads ?? []) {
    names.add(path.basename(String(read)).replace(/\.md$/i, ''));
  }
  return names;
}

export function scoreRouting(fixtures, records) {
  const latest = new Map();
  for (const record of records) {
    if (!String(record.fixture).startsWith('route-')) continue;
    latest.set(record.fixture, record);
  }

  const rows = [];
  let tp = 0;
  let fp = 0;
  let fn = 0;
  let hits = 0;
  let extra = 0;

  for (const fixture of fixtures) {
    const record = latest.get(fixture.id);
    if (!record) continue;
    const expected = new Set(fixture.expectedSkills ?? []);
    const predicted = predictedSkills(record);
    const truePositives = [...predicted].filter((skill) => expected.has(skill));
    const falsePositives = [...predicted].filter((skill) => !expected.has(skill));
    const falseNegatives = [...expected].filter((skill) => !predicted.has(skill));
    const correct = expected.size === 0 ? predicted.size === 0 : truePositives.length > 0;
    tp += truePositives.length;
    fp += falsePositives.length;
    fn += falseNegatives.length;
    if (correct) hits += 1;
    extra += Math.max(0, predicted.size - truePositives.length);
    rows.push({
      id: fixture.id,
      expected: [...expected].sort(),
      predicted: [...predicted].sort(),
      hit: correct,
      falsePositives,
      falseNegatives,
      tools: record.toolCalls,
      input: record.tokens?.input ?? null,
    });
  }

  const precision = tp + fp > 0 ? tp / (tp + fp) : 1;
  const recall = tp + fn > 0 ? tp / (tp + fn) : 1;
  const f1 = precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : 0;

  return { rows, precision, recall, f1, hits, total: rows.length, extra };
}

async function main() {
  const fixtures = await loadRoutingFixtures();
  const records = (await readFile(recordsFile, 'utf8'))
    .trim()
    .split('\n')
    .filter(Boolean)
    .map((line) => JSON.parse(line));
  const result = scoreRouting(fixtures, records);

  for (const row of result.rows) {
    const mark = row.hit ? 'HIT ' : 'MISS';
    process.stdout.write(
      `${row.id.padEnd(22)} ${mark} expected=${row.expected.join(',') || 'none'} ` +
        `predicted=${row.predicted.join(',') || 'none'} in=${row.input} tools=${row.tools}\n`,
    );
  }
  process.stdout.write(
    `\nprecision ${(result.precision * 100).toFixed(0)}%  recall ${(result.recall * 100).toFixed(0)}%  ` +
      `F1 ${(result.f1 * 100).toFixed(0)}%  hits ${result.hits}/${result.total}  ` +
      `extra skills per run ${(result.extra / Math.max(1, result.total)).toFixed(2)}\n`,
  );
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    process.stderr.write(`${error.stack ?? error.message}\n`);
    process.exit(1);
  });
}
