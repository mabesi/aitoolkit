#!/usr/bin/env node
import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const DEFAULT_MAX_LINES = 120;

const SIGNAL = /(FAIL|ERROR|Error:|error:|Traceback|AssertionError|panic:|fatal:|✗|✘|×|FAILED|FAILURES|Expected|Received|error TS\d+|SyntaxError|TypeError|ReferenceError|npm ERR!)/;
const SUMMARY = /(\d+\s+(passed|failed|skipped|errors?|warnings?)|tests?\s+(passed|failed)|Test Suites:|Ran \d+ test|BUILD (SUCCESS|FAILED)|Duration:|Time:\s|Done in|Finished in|exit code)/i;

function isNoise(line) {
  return (
    /^\s*$/.test(line) ||
    /^\s*(PASS|OK)\b/.test(line) ||
    /^\s*[✓✔]/.test(line) ||
    /^\s*[.·]+\s*$/.test(line) ||
    /^\s*\d+%/.test(line) ||
    /^>\s/.test(line) ||
    /^(Downloading|Collecting|Building|Compiling)\b/.test(line)
  );
}

/**
 * Compress noisy tool output while keeping failures, their context, and summaries.
 * @param {string} text
 * @param {{maxLines?: number}} [options]
 * @returns {{text: string, totalLines: number, keptLines: number, omittedLines: number}}
 */
export function filterOutput(text, { maxLines = DEFAULT_MAX_LINES } = {}) {
  const lines = String(text).replace(/\r\n/g, '\n').split('\n');
  const keep = new Set();

  // Keep the first meaningful lines as a header, but never keep PASS/OK noise.
  let headerKept = 0;
  for (let i = 0; i < lines.length && headerKept < 3; i += 1) {
    if (lines[i].trim() && !isNoise(lines[i])) {
      keep.add(i);
      headerKept += 1;
    }
  }

  lines.forEach((line, index) => {
    if (SIGNAL.test(line)) {
      for (let i = Math.max(0, index - 1); i <= Math.min(lines.length - 1, index + 2); i += 1) {
        if (!isNoise(lines[i])) keep.add(i);
      }
    }
    if (SUMMARY.test(line)) keep.add(index);
  });

  const tail = lines
    .map((line, index) => (line.trim() && !isNoise(line) ? index : -1))
    .filter((i) => i >= 0)
    .slice(-8);
  for (const index of tail) keep.add(index);

  let kept = [...keep].sort((a, b) => a - b).map((i) => lines[i]);

  // Collapse runs of blank lines produced by dropping noise.
  kept = kept.filter((line, index) => !(/^\s*$/.test(line) && /^\s*$/.test(kept[index - 1] ?? '')));

  let omitted = lines.length - kept.length;
  if (kept.length > maxLines) {
    const head = Math.max(1, Math.floor(maxLines * 0.4));
    const tail = Math.max(1, maxLines - head);
    omitted += kept.length - maxLines;
    kept = [
      ...kept.slice(0, head),
      `[aitoolkit] ... ${omitted} line(s) omitted; full output kept by the wrapper ...`,
      ...kept.slice(-tail),
    ];
  }

  return {
    text: kept.join('\n'),
    totalLines: lines.length,
    keptLines: kept.length,
    omittedLines: Math.max(0, omitted),
  };
}

async function persistFull(text) {
  const dir = path.join(process.cwd(), '.aitoolkit', 'artifacts');
  const file = path.join(dir, 'last-output.log');
  try {
    await mkdir(dir, { recursive: true });
    await writeFile(file, text, 'utf8');
    return file;
  } catch {
    return null;
  }
}

function splitArgv(argv) {
  const separator = argv.indexOf('--');
  const head = separator >= 0 ? argv.slice(0, separator) : argv;
  const command = separator >= 0 ? argv.slice(separator + 1) : argv;
  let maxLines = DEFAULT_MAX_LINES;
  let raw = false;
  for (let i = 0; i < head.length; i += 1) {
    if (head[i] === '--max-lines') {
      maxLines = Number.parseInt(head[i + 1], 10);
      i += 1;
    } else if (head[i] === '--raw') {
      raw = true;
    }
  }
  return { command, maxLines, raw };
}

async function main() {
  const { command, maxLines, raw } = splitArgv(process.argv.slice(2));
  if (command.length === 0) {
    process.stderr.write(
      'Usage: node shrink-output.mjs [--max-lines N] [--raw] -- <command> [args...]\n',
    );
    process.exit(2);
  }

  const child = spawn(command[0], command.slice(1), { stdio: ['inherit', 'pipe', 'pipe'] });
  let stdout = '';
  let stderr = '';
  child.stdout.on('data', (chunk) => {
    stdout += chunk;
  });
  child.stderr.on('data', (chunk) => {
    stderr += chunk;
  });

  const code = await new Promise((resolve, reject) => {
    child.on('error', reject);
    child.on('close', resolve);
  });

  const combined = [stdout, stderr].filter(Boolean).join('\n');
  const fullLog = await persistFull(combined);

  if (raw) {
    process.stdout.write(combined);
  } else {
    const result = filterOutput(combined, { maxLines });
    process.stdout.write(result.text.endsWith('\n') ? result.text : `${result.text}\n`);
    process.stderr.write(
      `[aitoolkit] ${result.totalLines} lines -> ${result.keptLines} ` +
        `(${result.omittedLines} omitted)` +
        `${fullLog ? `; full log: ${fullLog}` : ''}\n`,
    );
  }

  process.exit(code ?? 1);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    process.stderr.write(`${error.stack ?? error.message}\n`);
    process.exit(1);
  });
}
