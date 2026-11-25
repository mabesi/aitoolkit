#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const RISK_SURFACES = [
  ['auth', /(^|\/)(auth|authn|authz|session|login|logout|oauth|jwt|permission|rbac|acl)(\/|\.|$)/i],
  ['secrets', /(^|\/)(\.env|secrets?|credentials?|private[-_]?keys?)(\/|\.|$)/i],
  ['data/schema', /(^|\/)(migrations?|schema|models?|db|database|sql|repositories)(\/|\.|$)/i],
  ['payments', /(^|\/)(billing|payments?|stripe|checkout|invoices?)(\/|\.|$)/i],
  ['public-contract', /(^|\/)(api|routes?|controllers?|openapi|swagger|graphql|proto|handlers?)(\/|\.|$)/i],
  ['agent-config', /(^|\/)(AGENTS\.md|CLAUDE\.md|GEMINI\.md|opencode\.jsonc?|\.mcp\.json|\.claude|\.opencode|\.agents|\.agent-kit)(\/|$)/],
  ['ci/infra', /(^|\/)(\.github\/workflows|Dockerfile|docker-compose|terraform|k8s|helm|infra)(\/|\.|$)/i],
];

const SECRET_LINE = /(sk-[A-Za-z0-9]{20,}|ghp_[A-Za-z0-9]{20,}|gho_[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|BEGIN (?:RSA|OPENSSH|EC) PRIVATE KEY)/;

function runGit(cwd, args) {
  return execFileSync('git', args, { cwd, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
}

export function scanSecrets(diffText) {
  let count = 0;
  const files = new Set();
  let current = null;
  for (const line of String(diffText).split('\n')) {
    if (line.startsWith('+++ b/')) current = line.slice(6);
    else if (line.startsWith('+') && !line.startsWith('+++') && SECRET_LINE.test(line)) {
      count += 1;
      if (current) files.add(current);
    }
  }
  return { count, files: [...files] };
}

export function redactSecrets(text) {
  return String(text)
    .split('\n')
    .map((line) => (SECRET_LINE.test(line) ? line.replace(SECRET_LINE, '[REDACTED]') : line))
    .join('\n');
}

export function detectRisks(files, diffText = '') {
  const surfaces = new Map();
  for (const file of files) {
    for (const [name, pattern] of RISK_SURFACES) {
      if (pattern.test(file)) {
        if (!surfaces.has(name)) surfaces.set(name, { files: new Set(), note: null });
        surfaces.get(name).files.add(file);
      }
    }
  }
  const secrets = scanSecrets(diffText);
  if (secrets.count > 0) {
    surfaces.set('secret-like content', {
      files: new Set(secrets.files),
      note: `${secrets.count} added line(s); values are not printed`,
    });
  }
  return [...surfaces.entries()].map(([name, value]) => ({
    surface: name,
    files: [...value.files].sort(),
    note: value.note,
  }));
}

export function renderPacket({
  base,
  files,
  diff,
  numstat,
  untracked,
  risks,
  maxLines,
  maxFileLines,
  includeContent = true,
}) {
  const tracked = files.filter((file) => !file.status.includes('?')).length;
  const untrackedCount = files.length - tracked;
  const lines = [];

  lines.push('# Review packet', '');
  lines.push(`- Base: ${base ?? 'none (no merge base found)'}`);
  lines.push(`- Changed files: ${files.length} (tracked ${tracked}, untracked ${untrackedCount})`);
  lines.push(`- Diff: +${numstat.added} -${numstat.removed}`);
  lines.push('');

  lines.push('## Risk surfaces', '');
  if (risks.length === 0) {
    lines.push('None detected by path or diff heuristics.');
  } else {
    lines.push('| Surface | Files | Note |');
    lines.push('|---|---|---|');
    for (const risk of risks) {
      lines.push(`| ${risk.surface} | ${risk.files.join('<br>') || '—'} | ${risk.note ?? '—'} |`);
    }
    lines.push('', 'Heuristics only. Confirm in the source before acting.');
  }
  lines.push('');

  lines.push('## Files', '');
  for (const file of files) lines.push(`${file.status}\t${file.path}`);
  lines.push('');

  if (!includeContent) return lines.join('\n');

  const diffLines = redactSecrets(diff).split('\n');
  const kept = diffLines.slice(0, maxLines);
  const omitted = diffLines.length - kept.length;
  lines.push('## Diff', '', '```diff', ...kept);
  if (omitted > 0) lines.push(`[agent-kit] ... ${omitted} diff line(s) omitted ...`);
  lines.push('```', '');

  if (untracked.length > 0) {
    lines.push('## Untracked files', '');
    for (const item of untracked) {
      lines.push(`### ${item.path}`, '');
      if (item.binary) {
        lines.push('_binary file omitted_', '');
        continue;
      }
      const body = item.lines.slice(0, maxFileLines).map((line) =>
        SECRET_LINE.test(line) ? line.replace(SECRET_LINE, '[REDACTED]') : line,
      );
      lines.push('```text', ...body);
      if (item.lines.length > body.length) {
        lines.push(`[agent-kit] ... ${item.lines.length - body.length} line(s) omitted ...`);
      }
      lines.push('```', '');
    }
  }

  return lines.join('\n');
}

function resolveBase(cwd) {
  for (const ref of ['origin/HEAD', 'origin/main', 'origin/master', 'main', 'master']) {
    try {
      return runGit(cwd, ['merge-base', 'HEAD', ref]).trim();
    } catch {
      // try the next candidate
    }
  }
  return null;
}

function parseStatus(cwd) {
  const out = runGit(cwd, ['status', '--porcelain=v1', '-z', '--untracked-files=all']);
  const parts = out.split('\0');
  const files = [];
  for (let i = 0; i < parts.length; i += 1) {
    const record = parts[i];
    if (!record) continue;
    const status = record.slice(0, 2);
    const file = record.slice(3);
    if (status[0] === 'R' || status[0] === 'C') i += 1;
    files.push({ status, path: file });
  }
  return files;
}

function readUntracked(cwd, files) {
  const result = [];
  for (const file of files) {
    const full = path.join(cwd, file.path);
    try {
      const buffer = readFileSync(full);
      if (buffer.includes(0)) {
        result.push({ path: file.path, binary: true, lines: [] });
        continue;
      }
      result.push({
        path: file.path,
        binary: false,
        lines: buffer.toString('utf8').replace(/\r\n/g, '\n').split('\n'),
      });
    } catch {
      result.push({ path: file.path, binary: true, lines: [] });
    }
  }
  return result;
}

export function buildPacket(cwd, { base = null, maxLines = 400, maxFileLines = 80 } = {}) {
  const resolved = base ?? resolveBase(cwd);
  const files = parseStatus(cwd);
  const diff = resolved ? runGit(cwd, ['diff', resolved]) : runGit(cwd, ['diff', 'HEAD']);
  const numstatRaw = resolved
    ? runGit(cwd, ['diff', '--numstat', resolved])
    : runGit(cwd, ['diff', '--numstat', 'HEAD']);
  const numstat = { added: 0, removed: 0 };
  for (const line of numstatRaw.split('\n')) {
    const [add, remove] = line.split('\t');
    if (add !== '-' && remove !== '-') {
      numstat.added += Number.parseInt(add, 10) || 0;
      numstat.removed += Number.parseInt(remove, 10) || 0;
    }
  }
  const risks = detectRisks(files.map((file) => file.path), diff);
  const untracked = readUntracked(cwd, files.filter((file) => file.status === '??'));
  return { base: resolved, files, diff, numstat, risks, untracked, maxLines, maxFileLines };
}

function parseArgs(argv) {
  const options = { base: null, maxLines: 400, maxFileLines: 80, riskOnly: false, failOnRisk: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--base') options.base = argv[++i];
    else if (arg === '--max-lines') options.maxLines = Number.parseInt(argv[++i], 10) || 400;
    else if (arg === '--max-file-lines') options.maxFileLines = Number.parseInt(argv[++i], 10) || 80;
    else if (arg === '--risk-only') options.riskOnly = true;
    else if (arg === '--fail-on-risk') options.failOnRisk = true;
    else if (arg === '--help' || arg === '-h') options.help = true;
  }
  return options;
}

function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    process.stdout.write(
      'Usage: node review-packet.mjs [--base REF] [--max-lines N] [--max-file-lines N] [--risk-only] [--fail-on-risk]\n',
    );
    return 0;
  }
  const cwd = process.cwd();
  let packet;
  try {
    packet = buildPacket(cwd, options);
  } catch (error) {
    process.stderr.write(`review-packet: ${error.message}\n`);
    return 3;
  }
  if (options.riskOnly) {
    process.stdout.write(`${renderPacket({ ...packet, includeContent: false })}\n`);
  } else {
    process.stdout.write(`${renderPacket(packet)}\n`);
  }
  return options.failOnRisk && packet.risks.length > 0 ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    process.exit(main());
  } catch (error) {
    process.stderr.write(`${error.stack ?? error.message}\n`);
    process.exit(1);
  }
}
