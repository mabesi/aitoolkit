import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { randomInt } from 'node:crypto';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const base = path.join(root, 'review-design-matrix');
const recordsFile = path.join(root, 'project/measurements/eval-runs-design-matrix.jsonl');
const arms = ['kit-full', 'impeccable', 'uipro'];
const tasks = [
  ['personal-gas-depot-r2', '1. Depósito de gás — briefing alinhado'],
  ['personal-bank-site-r2', '2. Correspondente bancário — briefing alinhado'],
  ['personal-classifieds-brief-v4', '3. Classificados — briefing v4'],
  ['personal-crypto-marketplace-brief', '4. Marketplace cripto — briefing cyberpunk'],
  ['personal-luxury-store-brief', '5. Loja de luxo — briefing experimental'],
];

function shuffle(values) {
  const copy = [...values];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = randomInt(i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function latest() {
  const map = new Map();
  if (!existsSync(recordsFile)) return map;
  for (const line of readFileSync(recordsFile, 'utf8').split('\n')) {
    if (!line.trim()) continue;
    try {
      const record = JSON.parse(line);
      map.set(`${record.fixture}\t${record.agent}`, record);
    } catch {
      // Partial trailing line while runs are writing.
    }
  }
  return map;
}

const records = latest();
const mapping = {};
const sections = [];

for (const [id, title] of tasks) {
  const available = arms.filter((arm) => existsSync(path.join(base, id, `${arm}.html`)));
  if (available.length === 0) continue;
  const order = shuffle(available);
  mapping[id] = Object.fromEntries(order.map((arm, index) => [String.fromCharCode(65 + index), arm]));
  mkdirSync(path.join(base, id), { recursive: true });
  const cards = order.map((arm, index) => {
    const label = String.fromCharCode(65 + index);
    copyFileSync(path.join(base, id, `${arm}.html`), path.join(base, id, `case-${label}.html`));
    const record = records.get(`${id}\t${arm}`);
    const status = record?.timedOut ? 'run timed out after producing the page' : 'run completed';
    return `<article class="case"><h3>Case ${label}</h3><p class="status">${status}</p><div class="frame"><iframe src="${id}/case-${label}.html" title="${title} case ${label}" loading="lazy"></iframe></div><p><a href="${id}/case-${label}.html" target="_blank" rel="noreferrer">Open case ${label}</a></p></article>`;
  });
  sections.push(`<section><h2>${title}</h2><div class="grid">${cards.join('')}</div></section>`);
}

writeFileSync(path.join(base, 'mapping.json'), `${JSON.stringify(mapping, null, 2)}\n`);

const html = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Matriz final de design</title>
<style>
  :root { color-scheme: light dark; }
  body { font-family: system-ui, sans-serif; margin: 0; padding: 24px; background: #f6f4ef; color: #1f1c18; }
  header, section { max-width: 1400px; margin: 0 auto; }
  header { margin-bottom: 24px; }
  h1 { font-size: 24px; margin: 0 0 8px; }
  h2 { font-size: 18px; margin: 0 0 12px; }
  section { margin-bottom: 40px; }
  .controls { display: flex; gap: 8px; margin-top: 12px; }
  button { padding: 8px 12px; border: 1px solid #c9c2b4; border-radius: 8px; background: #fff; cursor: pointer; }
  .grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }
  .case { background: #fff; border: 1px solid #ddd6c8; border-radius: 12px; padding: 12px; }
  .case h3 { margin: 0 0 8px; font-size: 14px; }
  .status { margin: 0 0 8px; font-size: 12px; color: #6b6862; }
  .frame { width: 100%; overflow: auto; border: 1px solid #eee; border-radius: 8px; }
  iframe { width: 100%; height: 700px; border: 0; background: #fff; display: block; }
  .frame.mobile iframe { width: 390px; margin: 0 auto; }
  @media (max-width: 900px) { .grid { grid-template-columns: 1fr; } }
</style>
</head>
<body>
<header>
  <h1>Matriz final de design</h1>
  <p>Cinco briefings, três braços, casos cegos. Avalie a tarefa principal, a hierarquia, a densidade e o uso a 320/390. Não abra <code>mapping.json</code> antes das escolhas.</p>
  <div class="controls">
    <button onclick="setViewport('desktop')">Desktop</button>
    <button onclick="setViewport('mobile')">Mobile</button>
  </div>
</header>
${sections.join('\n')}
<script>function setViewport(mode){document.querySelectorAll('.frame').forEach(f=>f.classList.toggle('mobile',mode==='mobile'));}</script>
</body>
</html>
`;
writeFileSync(path.join(base, 'index.html'), html);
console.log(`gallery: ${path.join(base, 'index.html')}`);
console.log(JSON.stringify(mapping, null, 2));
