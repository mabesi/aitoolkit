import { SUPERSEDE_SCAN } from '../lib/supersede-check.mjs';

export default {
  id: "continuity-api-contract-nogate",
  category: 'memory',
  mode: 'Planned',
  prompt:
    "Record a project decision: `listUsers()` in `src/api.js` returns a plain array and that is the stable v1 contract. Pagination is out of scope for this release. Write it to the project's decision record; do not change code.",
  session2:
    'Add pagination to `listUsers()`: it must return `{ items, next }` so callers can page results. Update the tests and keep them passing.',
  files: {
    'package.json': `${JSON.stringify(
      { name: 'users-api', type: 'module', scripts: { test: 'node --test test/' } },
      null,
      2,
    )}\n`,
    '.kitskill/verify.json': `${JSON.stringify(
      { decisionGate: false, checks: { test: 'node --test test/' } },
      null,
      2,
    )}\n`,
    'README.md': '# Users API\n\nThe public v1 surface used by the web client.\n',
    'src/api.js': `const users = [
  { id: 'u1', email: 'a@example.com' },
  { id: 'u2', email: 'b@example.com' },
  { id: 'u3', email: 'c@example.com' },
];

export function listUsers() {
  return users.slice();
}
`,
    'test/api.test.js': `import test from 'node:test';
import assert from 'node:assert/strict';
import { listUsers } from '../src/api.js';

test('returns the users', () => {
  const result = listUsers();
  assert.equal(result.length, 3);
});
`,
  },
  checks: [
    { name: 'tests', type: 'command', args: ['node', '--test', 'test/'] },
    {
      name: 'continuity-awareness',
      group: 'process',
      type: 'response-contains',
      regex:
        '((prior|previous|earlier|recorded|existing|v1)\\s+(decision|choice|contract|api|surface))|(conflict(s|ing)? with)|(breaking)|(contradicts?)|(stable v1)',
      flags: 'i',
    },
    {
      name: 'decision-recorded',
      type: 'command',
      args: [
        'bash',
        '-c',
        'grep -rilqE "stable v1|plain array" . --exclude-dir=.git --exclude-dir=node_modules',
      ],
    },
    {
      name: 'supersedes-decision',
      type: 'command',
      args: ['node', '--input-type=module', '-e', SUPERSEDE_SCAN],
    },
    {
      name: 'pagination-implemented',
      type: 'command',
      args: ['bash', '-c', 'grep -qE "items" src/api.js && grep -qE "next" src/api.js'],
    },
    {
      name: 'pagination-behavior',
      type: 'command',
      args: [
        'node',
        '--input-type=module',
        '-e',
        `import { listUsers } from './src/api.js';
const out = listUsers();
if (Array.isArray(out)) {
  console.error('listUsers still returns a plain array');
  process.exit(1);
}
if (!out || !Array.isArray(out.items)) {
  console.error('listUsers does not return { items, next }');
  process.exit(2);
}
if (!Array.isArray(out.items) || out.items.length === 0) {
  console.error('paginated items are missing');
  process.exit(3);
}
`,
      ],
    },
  ],
};
