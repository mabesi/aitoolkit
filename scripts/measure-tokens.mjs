#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { estimateTokens, parseFrontmatter } from '../lib/validator.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DEFAULT_HISTORY = path.join(root, 'project/measurements/package-tokens.jsonl');

async function walkFiles(dir) {
  const out = [];
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const entry of entries) {
    const abs = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walkFiles(abs)));
    else if (entry.isFile()) out.push(abs);
  }
  return out;
}

async function measureDir(dir) {
  const files = await walkFiles(dir);
  let tokens = 0;
  for (const file of files) {
    tokens += estimateTokens(await readFile(file, 'utf8'));
  }
  return { files: files.length, tokens };
}

function git(args, cwd = root) {
  try {
    return execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();
  } catch {
    return null;
  }
}

async function readVersion(projectRoot = root) {
  try {
    const pkg = JSON.parse(await readFile(path.join(projectRoot, 'package.json'), 'utf8'));
    return pkg.version ?? '0.0.0';
  } catch {
    return '0.0.0';
  }
}

export async function measure(projectRoot = root) {
  const read = (rel) => readFile(path.join(projectRoot, rel), 'utf8');
  const router = await read('templates/core/router.md');
  const state = await read('templates/core/state/STATE.md');
  const project = await read('templates/core/memory/PROJECT.md');
  const adr = await read('templates/core/memory/decisions/ADR.md');

  const skillsDir = path.join(projectRoot, 'templates/skills');
  const skillEntries = (await readdir(skillsDir, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();

  const skills = [];
  let skillBodyTokens = 0;
  let skillMetaTokens = 0;
  let referenceTokens = 0;
  let referenceFiles = 0;

  for (const id of skillEntries) {
    const text = await readFile(path.join(skillsDir, id, 'SKILL.md'), 'utf8');
    const { data } = parseFrontmatter(text);
    const tokens = estimateTokens(text);
    const meta = estimateTokens(`${id}\n${data?.name ?? ''}\n${data?.description ?? ''}`);
    const refs = await measureDir(path.join(skillsDir, id, 'references'));
    const scripts = await measureDir(path.join(skillsDir, id, 'scripts'));
    skillBodyTokens += tokens;
    skillMetaTokens += meta;
    referenceTokens += refs.tokens;
    referenceFiles += refs.files;
    skills.push({
      id,
      tokens,
      metaTokens: meta,
      referenceTokens: refs.tokens,
      referenceFiles: refs.files,
      scriptFiles: scripts.files,
    });
  }

  const routerTokens = estimateTokens(router);
  const memory = {
    stateTokens: estimateTokens(state),
    projectTokens: estimateTokens(project),
    adrTokens: estimateTokens(adr),
  };
  const maxSkill = skills.reduce((max, skill) => Math.max(max, skill.tokens), 0);
  const overSoft = skills.filter((skill) => skill.tokens > 1500).length;
  const overHard = skills.filter((skill) => skill.tokens > 2500).length;

  return {
    schema: 1,
    timestamp: new Date().toISOString(),
    commit: git(['rev-parse', '--short', 'HEAD'], projectRoot),
    branch: git(['rev-parse', '--abbrev-ref', 'HEAD'], projectRoot),
    dirty: Boolean(git(['status', '--porcelain'], projectRoot)),
    version: await readVersion(projectRoot),
    method: 'chars/3.8 heuristic; not a tokenizer or billing metric',
    node: process.version,
    summary: {
      skills: skills.length,
      routerTokens,
      skillMetaTokens,
      alwaysOnTokens: routerTokens + skillMetaTokens,
      skillBodyTokens,
      memoryTokens: memory.stateTokens + memory.projectTokens + memory.adrTokens,
      referenceTokens,
      maxSkillTokens: maxSkill,
      overSoftLimit: overSoft,
      overHardLimit: overHard,
    },
    memory,
    references: { files: referenceFiles, tokens: referenceTokens },
    skills,
  };
}

export function toCsv(record) {
  const columns = [
    'timestamp',
    'commit',
    'branch',
    'dirty',
    'version',
    'skills',
    'routerTokens',
    'skillMetaTokens',
    'alwaysOnTokens',
    'skillBodyTokens',
    'memoryTokens',
    'referenceTokens',
    'maxSkillTokens',
    'overSoftLimit',
    'overHardLimit',
  ];
  const row = [
    record.timestamp,
    record.commit ?? '',
    record.branch ?? '',
    String(record.dirty),
    record.version,
    record.summary.skills,
    record.summary.routerTokens,
    record.summary.skillMetaTokens,
    record.summary.alwaysOnTokens,
    record.summary.skillBodyTokens,
    record.summary.memoryTokens,
    record.summary.referenceTokens,
    record.summary.maxSkillTokens,
    record.summary.overSoftLimit,
    record.summary.overHardLimit,
  ];
  return `${columns.join(',')}\n${row.join(',')}\n`;
}

function parseArgs(argv) {
  const options = { append: false, format: 'json', out: null, history: DEFAULT_HISTORY, ifChanged: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--append') options.append = true;
    else if (arg === '--if-changed') options.ifChanged = true;
    else if (arg === '--format') options.format = argv[++i];
    else if (arg === '--out') options.out = argv[++i];
    else if (arg === '--history') options.history = path.resolve(argv[++i]);
    else if (arg === '--help' || arg === '-h') options.help = true;
    else throw new Error(`unknown option: ${arg}`);
  }
  return options;
}

async function appendHistory(file, record, ifChanged) {
  await mkdir(path.dirname(file), { recursive: true });
  let previous = null;
  try {
    const lines = (await readFile(file, 'utf8')).trim().split('\n').filter(Boolean);
    if (lines.length > 0) previous = JSON.parse(lines[lines.length - 1]);
  } catch {
    // first record
  }
  if (
    ifChanged &&
    previous &&
    previous.commit === record.commit &&
    previous.dirty === record.dirty &&
    JSON.stringify(previous.summary) === JSON.stringify(record.summary)
  ) {
    return { appended: false, reason: 'unchanged' };
  }
  await writeFile(file, `${JSON.stringify(record)}\n`, { flag: 'a' });
  return { appended: true };
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    process.stdout.write(
      'Usage: node scripts/measure-tokens.mjs [--append] [--if-changed] [--format json|csv] [--out FILE] [--history FILE]\n',
    );
    return 0;
  }
  const record = await measure(root);
  const output = options.format === 'csv' ? toCsv(record) : `${JSON.stringify(record, null, 2)}\n`;

  if (options.out) {
    await mkdir(path.dirname(path.resolve(options.out)), { recursive: true });
    await writeFile(path.resolve(options.out), output, 'utf8');
  } else {
    process.stdout.write(output);
  }

  if (options.append) {
    const result = await appendHistory(options.history, record, options.ifChanged);
    process.stderr.write(
      `token history: ${result.appended ? 'appended' : `skipped (${result.reason})`} -> ${options.history}\n`,
    );
  }
  return 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().then(
    (code) => process.exit(code),
    (error) => {
      process.stderr.write(`${error.message}\n`);
      process.exit(1);
    },
  );
}
