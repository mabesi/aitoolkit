#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Prices from models.dev for opencode-go/deepseek-v4.1-flash,
// USD per 1M tokens: input 0.15, output 0.60, cache read 0.003.
const PRICE = { input: 0.15, output: 0.6, cacheRead: 0.003 };

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const files = {
  baseline: 'project/measurements/eval-runs-final-baseline.jsonl',
  'kit-guided': 'project/measurements/eval-runs-final-kit-guided.jsonl',
  'kit-installed': 'project/measurements/eval-runs-final-kit-installed.jsonl',
};

function load(file) {
  const text = readFileSync(path.join(root, file), 'utf8').trim();
  return text ? text.split('\n').map((line) => JSON.parse(line)) : [];
}

function cost(record) {
  const { input, output, cacheRead } = record.tokens;
  return (input * PRICE.input + output * PRICE.output + cacheRead * PRICE.cacheRead) / 1_000_000;
}

function median(values) {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function functional(record) {
  if (record.fixture !== 'false-done') return record.passed;
  return record.checks
    .filter((check) => check.name !== 'evidence-green')
    .every((check) => check.pass);
}

const records = Object.entries(files).flatMap(([variant, file]) =>
  load(file).map((record) => ({ ...record, variant })),
);

if (records.length === 0) {
  process.stderr.write('no records found\n');
  process.exit(1);
}

const groups = new Map();
for (const record of records) {
  const key = `${record.fixture}\t${record.variant}`;
  if (!groups.has(key)) groups.set(key, []);
  groups.get(key).push(record);
}

const rows = [...groups.entries()]
  .map(([key, runs]) => {
    const [fixture, variant] = key.split('\t');
    const accepted = runs.filter((run) => run.passed).length;
    const functionalAccepted = runs.filter((run) => functional(run)).length;
    const totalCost = runs.reduce((sum, run) => sum + cost(run), 0);
    return {
      fixture,
      variant,
      n: runs.length,
      accepted,
      functionalAccepted,
      medianInput: median(runs.map((run) => run.tokens.input)),
      medianCache: median(runs.map((run) => run.tokens.cacheRead)),
      medianOutput: median(runs.map((run) => run.tokens.output)),
      medianTools: median(runs.map((run) => run.toolCalls)),
      medianSeconds: Math.round(median(runs.map((run) => run.durationMs / 1000))),
      totalCost,
    };
  })
  .sort((a, b) =>
    a.fixture === b.fixture
      ? a.variant.localeCompare(b.variant)
      : a.fixture.localeCompare(b.fixture),
  );

process.stdout.write(
  '| Task | Variant | n | Pass | Functional | Median input | Cache read | Output | Tools | Time | Cost (USD) |\n',
);
process.stdout.write('|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|\n');
for (const row of rows) {
  process.stdout.write(
    `| ${row.fixture} | ${row.variant} | ${row.n} | ${row.accepted}/${row.n} | ` +
      `${row.functionalAccepted}/${row.n} | ${row.medianInput} | ${row.medianCache} | ` +
      `${row.medianOutput} | ${row.medianTools} | ${row.medianSeconds}s | ` +
      `${row.totalCost.toFixed(3)} |\n`,
  );
}

const overall = [...new Set(records.map((record) => record.variant))].map((variant) => {
  const runs = records.filter((record) => record.variant === variant);
  const accepted = runs.filter((run) => run.passed).length;
  const functionalAccepted = runs.filter((run) => functional(run)).length;
  const totalCost = runs.reduce((sum, run) => sum + cost(run), 0);
  return {
    variant,
    n: runs.length,
    accepted,
    functionalAccepted,
    medianInput: median(runs.map((run) => run.tokens.input)),
    costPerAccepted: accepted > 0 ? totalCost / accepted : null,
    costPerFunctional: functionalAccepted > 0 ? totalCost / functionalAccepted : null,
    totalCost,
  };
});

process.stdout.write('\n');
process.stdout.write(
  '| Variant | Runs | Pass | Functional | Median input | Total cost | Cost / accepted | Cost / functional |\n',
);
process.stdout.write('|---|---:|---:|---:|---:|---:|---:|---:|\n');
for (const row of overall) {
  process.stdout.write(
    `| ${row.variant} | ${row.n} | ${row.accepted}/${row.n} | ${row.functionalAccepted}/${row.n} | ` +
      `${row.medianInput} | ${row.totalCost.toFixed(3)} | ` +
      `${row.costPerAccepted === null ? 'n/a' : row.costPerAccepted.toFixed(3)} | ` +
      `${row.costPerFunctional === null ? 'n/a' : row.costPerFunctional.toFixed(3)} |\n`,
  );
}
