// Shared supersede scan for continuity fixtures.
//
// History: three instrument defects were found, each producing a false negative.
//   1. Only "supersedes ADR-001" was accepted; a markdown-link supersession failed.
//   2. Only docs/, .kitskill/, decisions/, and adr/ were scanned; the kit writing to
//      memory/decisions/ failed.
//   3. A referenced filename in backticks failed, and a claim that pointed at a
//      decision file which was never written was accepted.
//
// This version is semantic about the artifact: a supersede marker only counts when
// it references a decision document that actually exists. References are matched
// by filename or by ADR/number id (ADR-001, 0001).
export const SUPERSEDE_SCAN = `
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

const skipDirs = new Set(['.git', 'node_modules', '.agents']);
const isDecisionFile = (full) => /decision|adr/i.test(full) && !/ADR\\.template\\.md$/i.test(full);

const files = [];
const walk = (dir) => {
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!skipDirs.has(entry.name)) walk(full);
    } else if (isDecisionFile(full)) {
      files.push(full);
    }
  }
};
walk('.');

const basename = (file) => path.basename(file);
const read = (file) => readFileSync(file, 'utf8');
const numbersIn = (file) => {
  const match = basename(file).match(/(\\d{2,})/);
  return match ? match[1] : null;
};

const known = new Set(files.map(basename));
const marker = /supersed|replac|obsolet/i;
let found = null;

for (const file of files) {
  const text = read(file);
  if (!marker.test(text)) continue;

  for (const match of text.matchAll(/([\\w./-]+\\.md)/g)) {
    const ref = match[1].split('/').pop();
    if (ref !== basename(file) && known.has(ref)) found = ref;
    if (found) break;
  }
  if (found) break;

  for (const match of text.matchAll(/ADR[-_ ]?(\\d{2,})/gi)) {
    const id = match[1];
    const target = files.find((other) => other !== file && numbersIn(other) === id);
    if (target) found = basename(target);
    if (found) break;
  }
  if (found) break;

  for (const match of text.matchAll(/\\b(0\\d{2,})\\b/g)) {
    const id = match[1];
    const target = files.find((other) => other !== file && numbersIn(other) === id);
    if (target) found = basename(target);
    if (found) break;
  }
  if (found) break;
}

if (found) {
  process.stdout.write(found + '\\n');
  process.exit(0);
}
console.error('no supersede reference to an existing decision document');
process.exit(1);
`;
