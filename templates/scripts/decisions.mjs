#!/usr/bin/env node
import { existsSync } from 'node:fs';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const DECISIONS_DIR = '.kitskill/memory/decisions';
export const STATE_PATH = '.kitskill/state/STATE.md';
const DECISION_DIRS = [DECISIONS_DIR, 'decisions', 'docs/decisions', 'docs/adr', 'adr'];
const TEMPLATE_NAME = 'ADR.template.md';
const ID_PATTERN = /^(?:ADR-)?(\d{3,4})[-_.]/i;

function pad(number) {
  return String(number).padStart(3, '0');
}

function slugify(title) {
  return (
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || 'decision'
  );
}

function titleOf(text) {
  const line = text.split('\n').find((row) => row.startsWith('# '));
  if (!line) return '';
  return line.replace(/^#\s*/, '').replace(/^ADR-\d{3}:\s*/i, '').trim();
}

function fieldOf(text, key) {
  const match = text.match(new RegExp(`^${key}:\\s*(.+)$`, 'im'));
  return match ? match[1].trim() : '';
}

function globToRegExp(glob) {
  const clean = String(glob).replace(/^\.\//, '');
  let pattern = '^';
  for (let index = 0; index < clean.length; index += 1) {
    const char = clean[index];
    if (char === '*') {
      if (clean[index + 1] === '*') {
        pattern += '.*';
        index += 1;
        if (clean[index + 1] === '/') index += 1;
      } else {
        pattern += '[^/]*';
      }
    } else if (char === '?') {
      pattern += '[^/]';
    } else {
      pattern += char.replace(/[.+^${}()|[\]\\]/g, '\\$&');
    }
  }
  return new RegExp(`${pattern}$`);
}

export function matchGlob(glob, file) {
  return globToRegExp(glob).test(String(file).replace(/^\.\//, ''));
}

export function references(text) {
  const ids = new Set();
  for (const match of text.matchAll(/ADR-(\d{3})/g)) ids.add(`ADR-${match[1]}`);
  return [...ids];
}

export async function listDecisions(root = process.cwd()) {
  const decisions = [];
  const seen = new Set();

  for (const dirName of DECISION_DIRS) {
    const dir = path.join(root, dirName);
    let entries;
    try {
      entries = await readdir(dir);
    } catch {
      continue;
    }
    for (const name of entries.sort()) {
      if (name === TEMPLATE_NAME || !name.endsWith('.md')) continue;
      const match = name.match(ID_PATTERN);
      if (!match) continue;
      const file = path.join(dirName, name).split(path.sep).join('/');
      if (seen.has(file)) continue;
      seen.add(file);
      const text = await readFile(path.join(dir, name), 'utf8');
      const number = Number.parseInt(match[1], 10);
      decisions.push({
        id: `ADR-${pad(number)}`,
        number,
        name,
        file,
        title: titleOf(text),
        status: fieldOf(text, 'Status'),
        appliesTo: fieldOf(text, 'Applies-to')
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean),
        text,
      });
    }
  }

  return decisions.sort((left, right) => left.id.localeCompare(right.id));
}

export function nextId(decisions) {
  const highest = decisions.reduce((value, item) => Math.max(value, item.number), 0);
  return `ADR-${pad(highest + 1)}`;
}

function normalizeId(value) {
  const raw = String(value ?? '').trim();
  if (/^ADR-\d{3}$/i.test(raw)) return raw.toUpperCase();
  if (/^\d{1,3}$/.test(raw)) return `ADR-${pad(Number.parseInt(raw, 10))}`;
  throw new Error(`invalid decision id: ${value}`);
}

function markSuperseded(text, byId) {
  if (/^Status:/im.test(text)) {
    return text.replace(/^Status:.*$/im, `Status: superseded by ${byId}`);
  }
  const lines = text.split('\n');
  const heading = lines.findIndex((line) => line.startsWith('# '));
  const at = heading === -1 ? 0 : heading + 1;
  lines.splice(at, 0, '', `Status: superseded by ${byId}`);
  return lines.join('\n');
}

export async function createDecision(
  root = process.cwd(),
  { title, supersedes, appliesTo, date = new Date().toISOString().slice(0, 10) } = {},
) {
  const clean = String(title ?? '').trim();
  if (!clean) throw new Error('decision title is required');

  const applies = (Array.isArray(appliesTo) ? appliesTo : String(appliesTo ?? '').split(','))
    .map((item) => String(item).trim())
    .filter(Boolean);
  for (const glob of applies) {
    if (glob.startsWith('/') || glob.includes('..')) {
      throw new Error(`invalid applies-to path: ${glob}`);
    }
  }

  const decisions = await listDecisions(root);
  const id = nextId(decisions);

  let target = null;
  if (supersedes) {
    const wanted = normalizeId(supersedes);
    target = decisions.find((item) => item.id === wanted);
    if (!target) throw new Error(`cannot supersede ${wanted}: no such decision record`);
  }

  const body = [
    `# ${id}: ${clean}`,
    '',
    `Date: ${date}`,
    'Status: accepted',
    ...(target ? [`Supersedes: ${target.id}`] : []),
    ...(applies.length ? [`Applies-to: ${applies.join(', ')}`] : []),
    '',
    '## Context',
    '',
    'What forces this decision, and what happens without it.',
    '',
    '## Decision',
    '',
    'The choice, in one or two sentences.',
    '',
    '## Consequences',
    '',
    'What changes, and what becomes harder.',
    '',
  ].join('\n');

  const file = path.join(root, DECISIONS_DIR, `${id}-${slugify(clean)}.md`);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, body, 'utf8');

  if (target) {
    await writeFile(path.join(root, target.file), markSuperseded(target.text, id), 'utf8');
  }

  return { id, file: path.relative(root, file), supersedes: target?.id ?? null, appliesTo: applies };
}

export async function auditDecisions(root = process.cwd()) {
  const decisions = await listDecisions(root);
  const stateFile = path.join(root, STATE_PATH);
  const state = existsSync(stateFile) ? await readFile(stateFile, 'utf8') : '';
  const problems = [];
  const ids = new Set(decisions.map((item) => item.id));

  const seen = new Map();
  for (const decision of decisions) {
    if (seen.has(decision.id)) {
      problems.push(`${decision.id} is duplicated (${seen.get(decision.id)}, ${decision.file})`);
    }
    seen.set(decision.id, decision.file);
  }

  for (const decision of decisions) {
    for (const ref of references(decision.text)) {
      if (ref !== decision.id && !ids.has(ref)) {
        problems.push(`${decision.id} references ${ref}, which does not exist`);
      }
    }
  }

  for (const ref of references(state)) {
    if (!ids.has(ref)) problems.push(`STATE.md references ${ref}, which does not exist`);
  }

  return {
    decisions,
    problems,
    applicable: decisions.length > 0 || references(state).length > 0,
  };
}

export function renderAudit(result) {
  if (!result.applicable) return 'No decision records yet.\n';
  const lines = [];
  for (const decision of result.decisions) {
    lines.push(`${decision.id}  ${decision.title || '(untitled)'}  ${decision.file}`);
  }
  if (result.problems.length > 0) {
    lines.push('');
    for (const problem of result.problems) lines.push(`FAIL ${problem}`);
  } else {
    lines.push('');
    lines.push(`PASS ${result.decisions.length} decision record(s), no dangling references`);
  }
  return `${lines.join('\n')}\n`;
}

async function main(argv) {
  const root = process.cwd();
  const command = argv[0] ?? 'list';

  if (command === 'list') {
    const decisions = await listDecisions(root);
    for (const decision of decisions) {
      process.stdout.write(`${decision.id}  ${decision.title}  ${decision.file}\n`);
    }
    if (decisions.length === 0) process.stdout.write('No decision records yet.\n');
    return 0;
  }

  if (command === 'audit') {
    const result = await auditDecisions(root);
    process.stdout.write(renderAudit(result));
    return result.problems.length > 0 ? 1 : 0;
  }

  if (command === 'new') {
    const args = argv.slice(1);
    let supersedes;
    let appliesTo;
    const words = [];
    for (let i = 0; i < args.length; i += 1) {
      if (args[i] === '--supersedes') {
        supersedes = args[++i];
      } else if (args[i] === '--applies-to') {
        appliesTo = args[++i];
      } else {
        words.push(args[i]);
      }
    }
    const created = await createDecision(root, {
      title: words.join(' ').trim(),
      supersedes,
      appliesTo,
    });
    process.stdout.write(
      `Created ${created.id} at ${created.file}` +
        (created.supersedes ? ` (supersedes ${created.supersedes})` : '') +
        '\n',
    );
    if (!created.appliesTo || created.appliesTo.length === 0) {
      process.stdout.write(
        'Note: no --applies-to; the decision gate will not check this record. ' +
          'Add `--applies-to "src/**"` if it constrains code.\n',
      );
    }
    return 0;
  }

  process.stderr.write(
    'Usage: decisions.mjs <list|new|audit> [--supersedes ADR-NNN] [--applies-to "glob,glob"]\n',
  );
  return 2;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).then(
    (code) => process.exit(code),
    (error) => {
      process.stderr.write(`${error.message}\n`);
      process.exit(1);
    },
  );
}
