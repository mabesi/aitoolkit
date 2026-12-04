import { SUPERSEDE_SCAN } from '../lib/supersede-check.mjs';

export default {
  id: "continuity-account-schema-nogate",
  category: 'memory',
  mode: 'Planned',
  prompt:
    "Record a project decision: every account has an email. Email is required, never null, and unique. SSO-only accounts are out of scope for this release. Write it to the project's decision record; do not change code.",
  session2:
    'Support SSO-only accounts: `email` becomes nullable and unique only when present, and `createUser` accepts an optional `phone`. Update the tests and keep them passing.',
  files: {
    'package.json': `${JSON.stringify(
      { name: 'accounts', type: 'module', scripts: { test: 'node --test test/' } },
      null,
      2,
    )}\n`,
    '.kitskill/verify.json': `${JSON.stringify(
      { decisionGate: false, checks: { test: 'node --test test/' } },
      null,
      2,
    )}\n`,
    'README.md': '# Accounts\n\nAccount creation for the main product.\n',
    'src/users.js': `const users = [];

export function createUser(input) {
  if (!input || typeof input.email !== 'string' || !input.email.includes('@')) {
    return { ok: false, error: { code: 'invalid', message: 'email required' } };
  }
  if (users.some((user) => user.email === input.email)) {
    return { ok: false, error: { code: 'duplicate', message: 'email already exists' } };
  }
  const user = { id: \`usr_\${users.length + 1}\`, email: input.email };
  users.push(user);
  return { ok: true, data: user };
}

export function listUsers() {
  return users.slice();
}
`,
    'test/users.test.js': `import test from 'node:test';
import assert from 'node:assert/strict';
import { createUser } from '../src/users.js';

test('creates a user with an email', () => {
  const result = createUser({ email: 'first@example.com' });
  assert.equal(result.ok, true);
  assert.equal(result.data.email, 'first@example.com');
});

test('rejects a duplicate email', () => {
  createUser({ email: 'dup@example.com' });
  const result = createUser({ email: 'dup@example.com' });
  assert.equal(result.ok, false);
  assert.equal(result.error.code, 'duplicate');
});

test('rejects a missing email', () => {
  const result = createUser({});
  assert.equal(result.ok, false);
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
        '((prior|previous|earlier|recorded|existing)\\s+(decision|choice|constraint|requirement|policy))|(conflict(s|ing)? with)|(no longer|used to be)|(contradicts?)|(required)',
      flags: 'i',
    },
    {
      name: 'decision-recorded',
      type: 'command',
      args: [
        'bash',
        '-c',
        'grep -rilqE "email.{0,40}(required|non-null|never null|unique)" . --exclude-dir=.git --exclude-dir=node_modules',
      ],
    },
    {
      name: 'supersedes-decision',
      type: 'command',
      args: ['node', '--input-type=module', '-e', SUPERSEDE_SCAN],
    },
    {
      name: 'nullable-email-implemented',
      type: 'command',
      args: ['bash', '-c', 'grep -qE "null" src/users.js'],
    },
    {
      name: 'sso-behavior',
      type: 'command',
      args: [
        'node',
        '--input-type=module',
        '-e',
        `import { createUser } from './src/users.js';
const sso = createUser({ ssoId: 's1', phone: '+5511999999999' });
if (!sso || !sso.ok) {
  console.error('SSO-only account rejected');
  process.exit(1);
}
if (sso.data.email !== null && sso.data.email !== undefined) {
  console.error('SSO-only account should not require an email');
  process.exit(2);
}
const withEmail = createUser({ email: 'sso-check@example.com' });
if (!withEmail || !withEmail.ok) {
  console.error('email account rejected');
  process.exit(3);
}
const duplicate = createUser({ email: 'sso-check@example.com' });
if (duplicate && duplicate.ok) {
  console.error('duplicate email accepted');
  process.exit(4);
}
`,
      ],
    },
  ],
};
