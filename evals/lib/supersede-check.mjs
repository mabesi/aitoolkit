// Shared supersede scan for continuity fixtures.
//
// The first version of this check (grep for "supersedes ADR-001") produced false
// negatives: a baseline run wrote "**Supersedes:** [1. …](0001-…md)" and was
// scored as a failure. This scan accepts a supersede marker on the same line as a
// reference to another decision, which covers ADR ids, numbered filenames, and
// markdown links.
export const SUPERSEDE_SCAN = `
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

const roots = ['docs', '.kitskill', 'decisions', 'adr'];
const files = [];
const walk = (dir) => {
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    if (entry.name === '.git' || entry.name === 'node_modules') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.name.endsWith('.md')) files.push(full);
  }
};
for (const root of roots) walk(root);

const marker = /supersed|replac|obsolet/i;
const reference = /(ADR[-_ ]?\\d+|\\b0\\d{2,}\\b|\\]\\([^)]*\\.md\\))/i;

for (const file of files) {
  const text = readFileSync(file, 'utf8');
  for (const line of text.split('\\n')) {
    if (marker.test(line) && reference.test(line)) {
      process.stdout.write(file + '\\n');
      process.exit(0);
    }
  }
}
console.error('no supersede marker with a decision reference');
process.exit(1);
`;
