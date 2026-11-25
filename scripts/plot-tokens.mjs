#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const defaultHistory = path.join(root, 'project/measurements/package-tokens.jsonl');
const defaultOut = path.join(root, 'project/measurements/package-tokens.svg');

const METRICS = [
  { key: 'routerTokens', label: 'Router', color: '#2563eb' },
  { key: 'alwaysOnTokens', label: 'Always-on', color: '#7c3aed' },
  { key: 'skillBodyTokens', label: 'Skill bodies', color: '#059669' },
  { key: 'referenceTokens', label: 'References', color: '#d97706' },
];

function escape(value) {
  return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/**
 * Render a dependency-free SVG line chart from package token records.
 * @param {Array<{commit?: string, summary: Record<string, number>}>} records
 */
export function renderSvg(records) {
  const width = 960;
  const height = 480;
  const pad = { left: 74, right: 32, top: 74, bottom: 70 };
  const plotWidth = width - pad.left - pad.right;
  const plotHeight = height - pad.top - pad.bottom;
  const max = Math.max(
    1,
    ...records.flatMap((record) => METRICS.map((metric) => record.summary?.[metric.key] ?? 0)),
  );
  const niceMax = Math.max(500, Math.ceil(max / 500) * 500);
  const x = (index) =>
    records.length <= 1
      ? pad.left + plotWidth / 2
      : pad.left + (index * plotWidth) / (records.length - 1);
  const y = (value) => pad.top + plotHeight - (value / niceMax) * plotHeight;

  const parts = [];
  parts.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title desc">`);
  parts.push('<title id="title">agent-kit token footprint</title>');
  parts.push('<desc id="desc">Line chart of router, always-on, skill body, and reference token estimates over recorded commits.</desc>');
  parts.push('<rect width="100%" height="100%" fill="#ffffff"/>');
  parts.push(`<text x="${pad.left}" y="34" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="20" font-weight="600" fill="#111827">agent-kit token footprint</text>`);
  parts.push(`<text x="${pad.left}" y="54" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="12" fill="#6b7280">Estimated tokens (chars / 3.8); not a tokenizer or billing metric.</text>`);

  for (let step = 0; step <= 4; step += 1) {
    const value = (niceMax / 4) * step;
    const lineY = y(value);
    parts.push(`<line x1="${pad.left}" y1="${lineY.toFixed(1)}" x2="${pad.left + plotWidth}" y2="${lineY.toFixed(1)}" stroke="#e5e7eb" stroke-width="1"/>`);
    parts.push(`<text x="${pad.left - 10}" y="${(lineY + 4).toFixed(1)}" text-anchor="end" font-family="system-ui, sans-serif" font-size="11" fill="#6b7280">${Math.round(value).toLocaleString('en-US')}</text>`);
  }

  records.forEach((record, index) => {
    const label = record.commit ?? `#${index + 1}`;
    parts.push(`<text x="${x(index).toFixed(1)}" y="${height - pad.bottom + 22}" text-anchor="middle" font-family="ui-monospace, monospace" font-size="10" fill="#6b7280">${escape(label)}</text>`);
  });

  for (const metric of METRICS) {
    const points = records.map((record, index) => [x(index), y(record.summary?.[metric.key] ?? 0)]);
    parts.push(`<polyline fill="none" stroke="${metric.color}" stroke-width="2.5" points="${points.map(([px, py]) => `${px.toFixed(1)},${py.toFixed(1)}`).join(' ')}"/>`);
    for (const [px, py] of points) {
      parts.push(`<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="4" fill="${metric.color}"/>`);
    }
  }

  const legendX = pad.left;
  const legendY = 96;
  METRICS.forEach((metric, index) => {
    const gx = legendX + index * 170;
    parts.push(`<rect x="${gx}" y="${legendY - 9}" width="14" height="3" fill="${metric.color}"/>`);
    parts.push(`<text x="${gx + 20}" y="${legendY - 4}" font-family="system-ui, sans-serif" font-size="12" fill="#374151">${metric.label}</text>`);
  });

  parts.push('</svg>');
  return `${parts.join('\n')}\n`;
}

function parseArgs(argv) {
  const options = { history: defaultHistory, out: defaultOut, help: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--history') options.history = path.resolve(argv[++i]);
    else if (arg === '--out') options.out = path.resolve(argv[++i]);
    else if (arg === '--help' || arg === '-h') options.help = true;
    else throw new Error(`unknown option: ${arg}`);
  }
  return options;
}

function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    process.stdout.write('Usage: node scripts/plot-tokens.mjs [--history FILE] [--out FILE]\n');
    return 0;
  }
  const records = readFileSync(options.history, 'utf8')
    .trim()
    .split('\n')
    .filter(Boolean)
    .map((line) => JSON.parse(line));
  if (records.length === 0) {
    process.stderr.write('no token records found\n');
    return 1;
  }
  writeFileSync(options.out, renderSvg(records), 'utf8');
  process.stdout.write(`wrote ${options.out} (${records.length} record(s))\n`);
  return 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    process.exit(main());
  } catch (error) {
    process.stderr.write(`${error.message}\n`);
    process.exit(1);
  }
}
