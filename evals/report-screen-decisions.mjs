#!/usr/bin/env node
// Build a local report from the screen-decision records.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { buildScreenPrompt, screenPromptIds } from './design-screen-prompts.mjs';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const recordsFile = process.argv[2]
  ? path.resolve(process.argv[2])
  : path.join(root, 'project/measurements/eval-runs-screen-decisions.jsonl');
const outDir = process.argv[3]
  ? path.resolve(process.argv[3])
  : path.join(root, 'review-screen-decisions');

if (!existsSync(recordsFile)) {
  console.error(`missing records: ${recordsFile}`);
  process.exit(2);
}

const latest = new Map();
for (const line of readFileSync(recordsFile, 'utf8').split('\n')) {
  if (!line.trim()) continue;
  try {
    const record = JSON.parse(line);
    latest.set(`${record.promptId}\t${record.agent}`, record);
  } catch {
    // Ignore a partial trailing line.
  }
}

const arms = [...new Set([...latest.values()].map((record) => record.agent))];
const ids = screenPromptIds().filter((id) => arms.some((arm) => latest.has(`${id}\t${arm}`)));
const median = (values) => {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
};

const escapeHtml = (value) =>
  String(value).replace(/[&<>"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[char]);

const summary = arms.map((arm) => {
  const records = [...latest.values()].filter((record) => record.agent === arm);
  const completed = records.filter((record) => record.status === 0 && !record.timedOut);
  return {
    arm,
    runs: records.length,
    completed: completed.length,
    medianInput: median(completed.map((record) => record.tokens?.input ?? 0)),
    medianOutput: median(completed.map((record) => record.tokens?.output ?? 0)),
    medianTools: median(completed.map((record) => record.toolCalls ?? 0)),
    medianSeconds: median(completed.map((record) => Math.round(record.durationMs / 1000))),
  };
});

const markdown = [`# Screen decisions — 20 prompts`, '', '| Arm | Runs | Completed | Median input | Median output | Median tools | Median time |', '|---|---:|---:|---:|---:|---:|---:|'];
for (const row of summary) {
  markdown.push(
    `| ${row.arm} | ${row.runs} | ${row.completed} | ${row.medianInput} | ${row.medianOutput} | ${row.medianTools} | ${row.medianSeconds}s |`,
  );
}
markdown.push('');

const sections = [];
for (const [index, id] of ids.entries()) {
  const ask = buildScreenPrompt(id).split('\n\n')[0];
  markdown.push(`## ${index + 1}. ${ask}`, '');
  const cards = arms.map((arm) => {
    const record = latest.get(`${id}\t${arm}`);
    if (!record) return '';
    const body = record.response || '(empty response)';
    markdown.push(`### ${arm}`, '', body, '');
    return `<article class="answer"><h3>${escapeHtml(arm)}</h3><p class="meta">${record.status === 0 && !record.timedOut ? 'completed' : escapeHtml(record.statusText || 'failed')} · ${record.tokens?.input ?? 0} in / ${record.tokens?.output ?? 0} out · ${Math.round((record.durationMs ?? 0) / 1000)}s</p><pre>${escapeHtml(body)}</pre></article>`;
  });
  sections.push(`<section><h2>${index + 1}. ${escapeHtml(ask)}</h2><div class="grid">${cards.join('')}</div></section>`);
}

const html = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Screen decisions — 20 prompts</title>
<style>
  :root { color-scheme: light dark; }
  body { font-family: system-ui, sans-serif; margin: 0; padding: 24px; background: #f6f4ef; color: #1f1c18; }
  header, section { max-width: 1500px; margin: 0 auto; }
  header { margin-bottom: 24px; }
  h1 { font-size: 24px; margin: 0 0 8px; }
  h2 { font-size: 17px; margin: 0 0 12px; }
  section { margin-bottom: 32px; }
  .grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
  .answer { background: #fff; border: 1px solid #ddd6c8; border-radius: 10px; padding: 12px; min-width: 0; }
  .answer h3 { margin: 0 0 4px; font-size: 13px; text-transform: uppercase; letter-spacing: .04em; }
  .meta { margin: 0 0 8px; font-size: 11px; color: #6b6862; }
  pre { margin: 0; white-space: pre-wrap; overflow-wrap: anywhere; font: 13px/1.45 ui-monospace, SFMono-Regular, Menlo, monospace; }
  table { border-collapse: collapse; font-size: 13px; background: #fff; }
  th, td { border: 1px solid #ddd6c8; padding: 6px 10px; text-align: right; }
  th:first-child, td:first-child { text-align: left; }
  @media (max-width: 900px) { .grid { grid-template-columns: 1fr; } }
</style>
</head>
<body>
<header>
  <h1>Screen decisions — 20 prompts</h1>
  <p>Cada skill recebeu só o negócio e inferiu a tela, a função principal e as secundárias. Respostas em texto, máximo de 12 linhas.</p>
  <table>
    <thead><tr><th>Arm</th><th>Runs</th><th>Completed</th><th>Median input</th><th>Median output</th><th>Median tools</th><th>Median time</th></tr></thead>
    <tbody>${summary.map((row) => `<tr><td>${escapeHtml(row.arm)}</td><td>${row.runs}</td><td>${row.completed}</td><td>${row.medianInput}</td><td>${row.medianOutput}</td><td>${row.medianTools}</td><td>${row.medianSeconds}s</td></tr>`).join('')}</tbody>
  </table>
</header>
${sections.join('\n')}
</body>
</html>
`;

writeFileSync(path.join(outDir, 'report.md'), `${markdown.join('\n')}\n`);
writeFileSync(path.join(outDir, 'index.html'), html);
console.log(`report: ${path.join(outDir, 'index.html')}`);
console.log(`markdown: ${path.join(outDir, 'report.md')}`);
console.log(summary);
