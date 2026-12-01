#!/usr/bin/env node
import { readFileSync } from 'node:fs';

function median(values) {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

export function summarize(records) {
  const groups = new Map();
  for (const record of records) {
    const key = `${record.experience}/${record.arm}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(record);
  }
  return [...groups.entries()]
    .map(([key, rows]) => ({
      key,
      n: rows.length,
      accepted: rows.filter((row) => row.accepted).length,
      medianTime: median(rows.map((row) => row.timeSeconds)),
      meanQuiz: rows.reduce((sum, row) => sum + row.quiz, 0) / rows.length,
      meanExplanation: rows.reduce((sum, row) => sum + row.explanation, 0) / rows.length,
      meanInterventions: rows.reduce((sum, row) => sum + row.interventions, 0) / rows.length,
    }))
    .sort((a, b) => a.key.localeCompare(b.key));
}

function main(argv) {
  const file = argv[2];
  if (!file) {
    process.stderr.write('usage: node analyze.mjs <records.jsonl>\n');
    return 2;
  }
  const records = readFileSync(file, 'utf8')
    .trim()
    .split('\n')
    .filter(Boolean)
    .map((line) => JSON.parse(line));
  const rows = summarize(records);
  process.stdout.write('group\tn\taccepted\tmedian_time\tquiz\texplanation\tinterventions\n');
  for (const row of rows) {
    process.stdout.write(
      `${row.key}\t${row.n}\t${row.accepted}\t${row.medianTime}\t` +
        `${row.meanQuiz.toFixed(2)}\t${row.meanExplanation.toFixed(2)}\t` +
        `${row.meanInterventions.toFixed(2)}\n`,
    );
  }
  return 0;
}

if (process.argv[1] && process.argv[1].endsWith('analyze.mjs')) {
  process.exit(main(process.argv));
}
