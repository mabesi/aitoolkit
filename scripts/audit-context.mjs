#!/usr/bin/env node
import { readdir, readFile, realpath, stat } from 'node:fs/promises';
import { homedir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { estimateTokens } from '../lib/validator.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function expand(value) {
  if (value === '~') return homedir();
  if (value.startsWith('~/')) return path.join(homedir(), value.slice(2));
  return value;
}

async function readJson(file) {
  try {
    return JSON.parse(await readFile(file, 'utf8'));
  } catch (error) {
    throw new Error(`cannot read JSON config ${file}: ${error.message}`);
  }
}

async function walk(dir, depth = 0) {
  const out = [];
  if (depth > 3) return out;
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const entry of entries) {
    const abs = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(abs, depth + 1)));
    else if (entry.isFile() && entry.name === 'SKILL.md') out.push(abs);
  }
  return out;
}

function skillRoots(config) {
  const configured = config?.skills;
  const values = Array.isArray(configured)
    ? configured
    : Array.isArray(configured?.paths)
      ? configured.paths
      : [];
  const roots = values.filter((value) => typeof value === 'string' && !/^https?:/.test(value)).map(expand);
  if (roots.length === 0) roots.push(path.join(homedir(), '.config/opencode/skills'));
  return [...new Set(roots)];
}

function isSkillBody(file, text) {
  return path.basename(file) === 'SKILL.md' || (/^---\n/.test(text) && /^name:/m.test(text));
}

async function fileInfo(file) {
  try {
    const st = await stat(file);
    if (!st.isFile()) return null;
    const text = await readFile(file, 'utf8');
    return { file, chars: text.length, tokens: estimateTokens(text), text, real: await realpath(file) };
  } catch {
    return null;
  }
}

export async function auditContext({ configPath, projectRoot = root } = {}) {
  const configFile = configPath ?? path.join(homedir(), '.config/opencode/opencode.json');
  const config = await readJson(configFile);
  const instructions = Array.isArray(config.instructions) ? config.instructions : [];
  const roots = skillRoots(config);

  const skills = [];
  for (const dir of roots) {
    for (const file of await walk(dir)) {
      const info = await fileInfo(file);
      if (!info) continue;
      const id = path.basename(path.dirname(file));
      const name = /^name:\s*(.+)$/m.exec(info.text)?.[1]?.replace(/^["']|["']$/g, '') ?? id;
      const description = /^description:\s*(.+)$/m.exec(info.text)?.[1]?.replace(/^["']|["']$/g, '') ?? '';
      skills.push({
        ...info,
        id,
        metaTokens: estimateTokens(`${id}\n${name}\n${description}`),
      });
    }
  }
  const byReal = new Map(skills.map((skill) => [skill.real, skill]));

  const host = [];
  for (const entry of instructions) {
    const info = await fileInfo(expand(entry));
    if (!info) {
      host.push({ path: entry, chars: 0, tokens: 0, kind: 'missing', duplicate: false });
      continue;
    }
    const duplicate = byReal.has(info.real);
    host.push({
      path: entry,
      chars: info.chars,
      tokens: info.tokens,
      kind: isSkillBody(info.file, info.text) ? 'skill-body' : 'instruction',
      duplicate,
    });
  }

  const project = [];
  for (const rel of ['AGENTS.md', 'CLAUDE.md', '.aitoolkit/router.md', '.aitoolkit/state/STATE.md', '.aitoolkit/memory/PROJECT.md']) {
    const info = await fileInfo(path.join(projectRoot, rel));
    if (info) project.push({ path: rel, chars: info.chars, tokens: info.tokens });
  }

  const projectSkills = [];
  const projectSkillsDir = path.join(projectRoot, '.agents/skills');
  for (const file of await walk(projectSkillsDir)) {
    const info = await fileInfo(file);
    if (!info) continue;
    const id = path.basename(path.dirname(file));
    const name = /^name:\s*(.+)$/m.exec(info.text)?.[1]?.replace(/^["']|["']$/g, '') ?? id;
    const description = /^description:\s*(.+)$/m.exec(info.text)?.[1]?.replace(/^["']|["']$/g, '') ?? '';
    projectSkills.push({
      id,
      bodyTokens: info.tokens,
      metaTokens: estimateTokens(`${id}\n${name}\n${description}`),
    });
  }

  const hostTokens = host.reduce((sum, item) => sum + item.tokens, 0);
  const hostSkillMetaTokens = skills.reduce((sum, skill) => sum + skill.metaTokens, 0);
  const redundant = host.filter((item) => item.duplicate && item.kind === 'skill-body');
  const redundantTokens = redundant.reduce((sum, item) => sum + item.tokens, 0);
  const projectRouter = project.find((item) => item.path === '.aitoolkit/router.md');
  const projectMeta = projectSkills.reduce((sum, item) => sum + item.metaTokens, 0);

  return {
    configFile,
    skillsRoots: roots,
    host,
    hostTokens,
    hostSkills: skills.map((skill) => ({
      id: skill.id,
      file: skill.file,
      chars: skill.chars,
      tokens: skill.tokens,
      metaTokens: skill.metaTokens,
    })),
    hostSkillMetaTokens,
    hostChars: host.reduce((sum, item) => sum + item.chars, 0),
    redundant,
    redundantTokens,
    project,
    projectSkills,
    projectRouterTokens: projectRouter?.tokens ?? 0,
    projectMetaTokens: projectMeta,
    estimate: 'chars/3.8 heuristic; not a tokenizer',
  };
}

function render(report) {
  const lines = [];
  lines.push(`config: ${report.configFile}`);
  lines.push(`method: ${report.estimate}`);
  lines.push('');
  lines.push('Host always-on instructions:');
  lines.push('  chars\ttokens\tkind\t\tdedup\tpath');
  for (const item of report.host) {
    lines.push(`  ${item.chars}\t${item.tokens}\t${item.kind.padEnd(12)}\t${item.duplicate ? 'yes' : 'no'}\t${item.path}`);
  }
  lines.push('');
  lines.push(`Host total: ${report.hostChars} chars, ~${report.hostTokens} tokens`);
  lines.push(`Host skills discovered: ${report.hostSkills.length}`);
  lines.push(`Host skill metadata: ~${report.hostSkillMetaTokens} tokens`);
  lines.push(`Redundant skill bodies: ${report.redundant.length}, ~${report.redundantTokens} tokens`);
  lines.push('');
  lines.push('Project files:');
  for (const item of report.project) lines.push(`  ${item.chars}\t${item.tokens}\t${item.path}`);
  lines.push('');
  lines.push(`Project router: ~${report.projectRouterTokens} tokens`);
  lines.push(`Project skill metadata: ~${report.projectMetaTokens} tokens (${report.projectSkills.length} skills)`);
  return `${lines.join('\n')}\n`;
}

function parseArgs(argv) {
  const options = { configPath: undefined, projectRoot: root, json: false, help: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--config') options.configPath = path.resolve(expand(argv[++i]));
    else if (arg === '--project') options.projectRoot = path.resolve(argv[++i]);
    else if (arg === '--json') options.json = true;
    else if (arg === '--help' || arg === '-h') options.help = true;
    else throw new Error(`unknown option: ${arg}`);
  }
  return options;
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    process.stdout.write(
      'Usage: node scripts/audit-context.mjs [--config FILE] [--project DIR] [--json]\n',
    );
    return 0;
  }
  const report = await auditContext(options);
  process.stdout.write(options.json ? `${JSON.stringify(report, null, 2)}\n` : render(report));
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
