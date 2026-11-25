#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

function median(values) {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
}

export function summarizeRecords(records) {
  const groups = new Map();
  for (const record of records) {
    const key = `${record.fixture}\t${record.agent}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(record);
  }
  return [...groups.entries()].map(([key, runs]) => {
    const [fixture, agent] = key.split('\t');
    const completed = runs.filter(
      (run) => !run.timedOut && (run.status === undefined || run.status === 0),
    );
    const checksPass = runs.filter((run) => (run.checks ?? []).every((check) => check.pass));
    const completedPass = completed.filter((run) =>
      (run.checks ?? []).every((check) => check.pass),
    );
    return {
      fixture,
      agent,
      runs: runs.length,
      completed: completed.length,
      timeouts: runs.filter((run) => run.timedOut).length,
      passRate: completed.length > 0 ? completedPass.length / completed.length : 0,
      checksRate: runs.length > 0 ? checksPass.length / runs.length : 0,
      medianInput: median(completed.map((run) => run.tokens?.input ?? 0)),
      medianOutput: median(completed.map((run) => run.tokens?.output ?? 0)),
      medianTools: median(completed.map((run) => run.toolCalls ?? 0)),
    };
  });
}

export function compareSummaries(before, after) {
  const key = (row) => `${row.fixture}\t${row.agent}`;
  const a = new Map(before.map((row) => [key(row), row]));
  const b = new Map(after.map((row) => [key(row), row]));
  const keys = [...new Set([...a.keys(), ...b.keys()])].sort();
  return keys.map((item) => {
    const left = a.get(item);
    const right = b.get(item);
    const [fixture, agent] = item.split('\t');
    const inputDelta =
      left && right && left.medianInput > 0
        ? (right.medianInput - left.medianInput) / left.medianInput
        : null;
    return {
      fixture,
      agent,
      before: left ?? null,
      after: right ?? null,
      inputDelta,
    };
  });
}

export function renderTable(rows, beforeLabel = 'before', afterLabel = 'after') {
  const lines = [];
  lines.push(
    `fixture\tagent\t${beforeLabel}Pass\t${afterLabel}Pass\t` +
      `${beforeLabel}Timeout\t${afterLabel}Timeout\t` +
      `${beforeLabel}In\t${afterLabel}In\tdeltaIn`,
  );
  for (const row of rows) {
    const pct = (value) => (value == null ? '—' : `${Math.round(value * 100)}%`);
    lines.push(
      [
        row.fixture,
        row.agent,
        pct(row.before?.passRate),
        pct(row.after?.passRate),
        row.before?.timeouts ?? '—',
        row.after?.timeouts ?? '—',
        row.before?.medianInput ?? '—',
        row.after?.medianInput ?? '—',
        row.inputDelta == null ? '—' : `${(row.inputDelta * 100).toFixed(1)}%`,
      ].join('\t'),
    );
  }
  return `${lines.join('\n')}\n`;
}

export function renderCsv(rows) {
  const columns = [
    'fixture',
    'agent',
    'before_pass_rate',
    'after_pass_rate',
    'before_timeouts',
    'after_timeouts',
    'before_median_input',
    'after_median_input',
    'input_delta',
  ];
  const lines = [columns.join(',')];
  for (const row of rows) {
    lines.push(
      [
        row.fixture,
        row.agent,
        row.before ? row.before.passRate.toFixed(3) : '',
        row.after ? row.after.passRate.toFixed(3) : '',
        row.before?.timeouts ?? '',
        row.after?.timeouts ?? '',
        row.before?.medianInput ?? '',
        row.after?.medianInput ?? '',
        row.inputDelta == null ? '' : row.inputDelta.toFixed(3),
      ].join(','),
    );
  }
  return `${lines.join('\n')}\n`;
}

function load(file) {
  return readFileSync(path.resolve(file), 'utf8')
    .trim()
    .split('\n')
    .filter(Boolean)
    .map((line) => JSON.parse(line));
}

function main() {
  const args = process.argv.slice(2);
  const files = [];
  let format = 'table';
  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === '--format') {
      format = args[++i] ?? 'table';
    } else {
      files.push(args[i]);
    }
  }
  if (files.length !== 2) {
    process.stderr.write(
      'Usage: node scripts/compare-evals.mjs <before.jsonl> <after.jsonl> [--format table|csv]\n',
    );
    return 2;
  }
  const before = summarizeRecords(load(files[0]));
  const after = summarizeRecords(load(files[1]));
  const rows = compareSummaries(before, after);
  process.stdout.write(
    format === 'csv'
      ? renderCsv(rows)
      : renderTable(rows, path.basename(files[0]), path.basename(files[1])),
  );
  return 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exit(main());
}
