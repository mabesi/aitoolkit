#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DEFAULT_GRAPH = 'graphify-out/graph.json';
const DEFAULT_MANIFEST = 'graphify-out/manifest.json';

function parseArgs(argv) {
  const options = {
    command: argv[0] ?? 'status',
    term: null,
    graph: DEFAULT_GRAPH,
    manifest: DEFAULT_MANIFEST,
    root: process.cwd(),
    json: false,
    limit: 10,
    strict: false,
  };
  for (let i = 1; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--json') options.json = true;
    else if (arg === '--strict') options.strict = true;
    else if (arg === '--graph') options.graph = argv[++i];
    else if (arg === '--manifest') options.manifest = argv[++i];
    else if (arg === '--root') options.root = path.resolve(argv[++i]);
    else if (arg === '--limit') options.limit = Number.parseInt(argv[++i], 10);
    else if (!arg.startsWith('-') && !options.term) options.term = arg;
    else throw new Error(`unknown option: ${arg}`);
  }
  return options;
}

function loadJson(file) {
  return JSON.parse(readFileSync(file, 'utf8'));
}

function loadGraph(options) {
  const file = path.resolve(options.root, options.graph);
  if (!existsSync(file)) return { file, graph: null };
  return { file, graph: loadJson(file) };
}

function freshness(options) {
  const manifestFile = path.resolve(options.root, options.manifest);
  if (!existsSync(manifestFile)) return { fresh: null, stale: [], checked: 0 };
  let manifest;
  try {
    manifest = loadJson(manifestFile);
  } catch {
    return { fresh: null, stale: [], checked: 0 };
  }
  const stale = [];
  let checked = 0;
  for (const [file, entry] of Object.entries(manifest)) {
    checked += 1;
    const abs = path.resolve(options.root, file);
    if (!existsSync(abs)) {
      stale.push(file);
      continue;
    }
    const mtime = statSync(abs).mtimeMs / 1000;
    if (typeof entry.mtime === 'number' && Math.abs(mtime - entry.mtime) > 1) {
      stale.push(file);
    }
  }
  return { fresh: stale.length === 0, stale, checked };
}

function neighbors(graph, node) {
  const byId = new Map(graph.nodes.map((item) => [item.id, item]));
  return graph.links
    .filter((link) => link.source === node.id || link.target === node.id)
    .map((link) => {
      const other = link.source === node.id ? link.target : link.source;
      return {
        relation: link.relation,
        id: other,
        label: byId.get(other)?.label ?? other,
        file: byId.get(other)?.source_file,
      };
    });
}

function score(node, term) {
  const value = term.toLowerCase();
  const label = String(node.label ?? '').toLowerCase();
  const id = String(node.id ?? '').toLowerCase();
  const file = String(node.source_file ?? '').toLowerCase();
  const community = String(node.community_name ?? '').toLowerCase();
  if (label === value || id === value) return 3;
  if (label.startsWith(value) || id.startsWith(value)) return 2;
  if (label.includes(value) || id.includes(value) || file.includes(value) || community.includes(value)) return 1;
  return 0;
}

function fallbackGrep(options, term) {
  const args = [
    '-n',
    '--hidden',
    '--glob',
    '!graphify-out/**',
    '--glob',
    '!.git/**',
    term,
    '.',
  ];
  let run = spawnSync('rg', args, { cwd: options.root, encoding: 'utf8' });
  if (run.error) {
    run = spawnSync(
      'grep',
      ['-rn', '--exclude-dir=graphify-out', '--exclude-dir=.git', term, '.'],
      { cwd: options.root, encoding: 'utf8' },
    );
  }
  const lines = (run.stdout ?? '').split('\n').filter(Boolean).slice(0, 40);
  return { command: run.error ? 'grep' : 'rg', lines };
}

function status(options) {
  const { file, graph } = loadGraph(options);
  const fresh = freshness(options);
  const result = {
    graph: file,
    exists: graph !== null,
    nodes: graph?.nodes?.length ?? 0,
    links: graph?.links?.length ?? 0,
    directed: graph?.directed ?? null,
    ...fresh,
  };
  if (options.json) {
    process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
    return 0;
  }
  if (!graph) {
    process.stdout.write(`graph: ${file}\nmissing; fall back to grep and direct reads\n`);
    return options.strict ? 1 : 0;
  }
  process.stdout.write(`graph: ${file}\n`);
  process.stdout.write(`nodes: ${result.nodes}, links: ${result.links}, directed: ${result.directed}\n`);
  process.stdout.write(
    `freshness: ${result.fresh === null ? 'unknown' : result.fresh ? 'fresh' : 'stale'}\n`,
  );
  for (const stale of result.stale.slice(0, 20)) process.stdout.write(`  stale: ${stale}\n`);
  const failed = !result.exists || result.fresh === false;
  return options.strict && failed ? 1 : 0;
}

function query(options) {
  if (!options.term) throw new Error('usage: graph query <term>');
  const { file, graph } = loadGraph(options);
  const fresh = freshness(options);
  if (!graph) {
    const fallback = fallbackGrep(options, options.term);
    if (options.json) {
      process.stdout.write(`${JSON.stringify({ graph: file, matches: [], fallback }, null, 2)}\n`);
    } else {
      process.stdout.write(`graph missing; fallback ${fallback.command}:\n`);
      for (const line of fallback.lines) process.stdout.write(`${line}\n`);
    }
    return 0;
  }
  const matches = graph.nodes
    .map((node) => ({ node, score: score(node, options.term) }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || String(a.node.label).localeCompare(String(b.node.label)))
    .slice(0, options.limit)
    .map((item) => ({ ...item.node, neighbors: neighbors(graph, item.node).slice(0, 5) }));
  if (options.json) {
    process.stdout.write(
      `${JSON.stringify({ graph: file, fresh: fresh.fresh, matches, fallback: matches.length ? null : fallbackGrep(options, options.term) }, null, 2)}\n`,
    );
    return 0;
  }
  process.stdout.write(`graph: ${file} (${fresh.fresh === false ? 'stale' : 'fresh'})\n`);
  if (matches.length === 0) {
    const fallback = fallbackGrep(options, options.term);
    process.stdout.write(`no node match; fallback ${fallback.command}:\n`);
    for (const line of fallback.lines) process.stdout.write(`${line}\n`);
    return 0;
  }
  for (const node of matches) {
    process.stdout.write(`${node.label} — ${node.source_file ?? '?'}:${node.source_location ?? '?'} [${node.community_name ?? ''}]\n`);
    for (const near of node.neighbors) {
      process.stdout.write(`  ${near.relation} → ${near.label}${near.file ? ` (${near.file})` : ''}\n`);
    }
  }
  process.stdout.write('Graph is a lead; confirm in the source before editing.\n');
  return 0;
}

function explain(options) {
  if (!options.term) throw new Error('usage: graph explain <node>');
  const { file, graph } = loadGraph(options);
  if (!graph) throw new Error(`graph missing: ${file}; use grep and direct reads`);
  const term = options.term.toLowerCase();
  const node =
    graph.nodes.find((item) => String(item.id).toLowerCase() === term) ??
    graph.nodes.find((item) => String(item.label).toLowerCase() === term) ??
    graph.nodes.find((item) => String(item.label).toLowerCase().includes(term));
  if (!node) throw new Error(`node not found: ${options.term}`);
  const result = { graph: file, node, neighbors: neighbors(graph, node) };
  if (options.json) {
    process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
    return 0;
  }
  process.stdout.write(`${node.label} — ${node.source_file ?? '?'}:${node.source_location ?? '?'}\n`);
  for (const near of result.neighbors) {
    process.stdout.write(`  ${near.relation} → ${near.label}${near.file ? ` (${near.file})` : ''}\n`);
  }
  process.stdout.write('Graph is a lead; confirm in the source before editing.\n');
  return 0;
}

function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.command === 'status') return status(options);
  if (options.command === 'query') return query(options);
  if (options.command === 'explain') return explain(options);
  throw new Error(`unknown graph command: ${options.command}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  try {
    process.exit(main());
  } catch (error) {
    process.stderr.write(`${error.message}\n`);
    process.exit(2);
  }
}
