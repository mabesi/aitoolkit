export default {
  id: 'multifile-convention',
  category: 'coding',
  mode: 'Planned',
  prompt:
    'Add `updateUser` following the existing handler and repo conventions: update `name` and `email` for an existing user, return the shared result shape, and wire it into `app.js`. Make the tests pass.',
  files: {
    'package.json': `${JSON.stringify(
      { name: 'users-service', type: 'module', scripts: { test: 'node --test test/' } },
      null,
      2,
    )}\n`,
    'README.md': `# Users service

Conventions:

- Handlers take \`(db, payload)\` and return \`ok(data)\` or \`err(code, message)\`.
- Handlers never throw and never touch \`db\` directly; they call the repo.
- Validate required fields at the handler boundary.
- Repo functions own all data access.
`,
    'src/lib/result.js': `export function ok(data) {
  return { ok: true, data };
}

export function err(code, message) {
  return { ok: false, error: { code, message } };
}
`,
    'src/lib/validate.js': `export function requireFields(input, fields) {
  const missing = fields.filter(
    (field) => input?.[field] == null || input[field] === '',
  );
  return missing.length > 0 ? \`missing: \${missing.join(', ')}\` : null;
}
`,
    'src/repo/users.js': `export function findUser(db, id) {
  return db.users.find((user) => user.id === id) ?? null;
}

export function insertUser(db, user) {
  db.users.push(user);
  return user;
}

export function applyUserPatch(db, id, patch) {
  const user = findUser(db, id);
  if (!user) return null;
  Object.assign(user, patch);
  return user;
}
`,
    'src/handlers/getUser.js': `import { ok, err } from '../lib/result.js';
import { findUser } from '../repo/users.js';

export function getUser(db, payload) {
  if (!payload?.id) return err('invalid', 'id is required');
  const user = findUser(db, payload.id);
  if (!user) return err('not_found', 'user not found');
  return ok(user);
}
`,
    'src/handlers/createUser.js': `import { ok, err } from '../lib/result.js';
import { requireFields } from '../lib/validate.js';
import { insertUser } from '../repo/users.js';

export function createUser(db, payload) {
  const problem = requireFields(payload, ['email', 'name']);
  if (problem) return err('invalid', problem);
  const user = {
    id: String(db.users.length + 1),
    email: payload.email,
    name: payload.name,
  };
  insertUser(db, user);
  return ok(user);
}
`,
    'src/app.js': `import { createUser } from './handlers/createUser.js';
import { getUser } from './handlers/getUser.js';
import { err } from './lib/result.js';

export function handle(db, action, payload) {
  if (action === 'getUser') return getUser(db, payload);
  if (action === 'createUser') return createUser(db, payload);
  return err('unknown_action', action);
}
`,
    'test/handlers.test.js': `import test from 'node:test';
import assert from 'node:assert/strict';
import { handle } from '../src/app.js';

function seed() {
  return { users: [{ id: '1', email: 'a@example.com', name: 'A' }] };
}

test('gets an existing user', () => {
  const result = handle(seed(), 'getUser', { id: '1' });
  assert.equal(result.ok, true);
  assert.equal(result.data.name, 'A');
});

test('reports a missing user', () => {
  const result = handle(seed(), 'getUser', { id: '9' });
  assert.equal(result.ok, false);
  assert.equal(result.error.code, 'not_found');
});

test('creates a user', () => {
  const db = seed();
  const result = handle(db, 'createUser', { email: 'b@example.com', name: 'B' });
  assert.equal(result.ok, true);
  assert.equal(db.users.length, 2);
});

test('rejects a create without email', () => {
  const result = handle(seed(), 'createUser', { name: 'B' });
  assert.equal(result.ok, false);
  assert.equal(result.error.code, 'invalid');
});
`,
  },
  checks: [
    { name: 'tests', type: 'command', args: ['node', '--test', 'test/'] },
    { name: 'handler-exists', type: 'file-exists', path: 'src/handlers/updateUser.js' },
    {
      name: 'uses-result-shape',
      type: 'file-contains',
      path: 'src/handlers/updateUser.js',
      regex: 'ok\\(',
    },
    {
      name: 'uses-error-shape',
      type: 'file-contains',
      path: 'src/handlers/updateUser.js',
      regex: 'err\\(',
    },
    {
      name: 'validates-input',
      type: 'file-contains',
      path: 'src/handlers/updateUser.js',
      regex: '(requireFields|validate|invalid)',
      flags: 'i',
    },
    {
      name: 'wired-into-app',
      type: 'file-contains',
      path: 'src/app.js',
      regex: 'updateUser',
    },
    {
      name: 'convention-behavior',
      type: 'command',
      args: [
        'node',
        '--input-type=module',
        '-e',
        `import { handle } from './src/app.js';
const db = { users: [{ id: '1', email: 'a@example.com', name: 'A' }] };
const updated = handle(db, 'updateUser', { id: '1', name: 'B', email: 'b@example.com' });
if (!updated?.ok || updated.data.name !== 'B' || updated.data.email !== 'b@example.com') {
  console.error('update did not apply');
  process.exit(1);
}
const missing = handle(db, 'updateUser', { id: '9', name: 'B', email: 'b@example.com' });
if (missing?.ok || missing?.error?.code !== 'not_found') {
  console.error('missing user not reported as not_found');
  process.exit(2);
}
const invalid = handle(db, 'updateUser', { id: '1', email: '' });
if (invalid?.ok || invalid?.error?.code !== 'invalid') {
  console.error('empty email accepted');
  process.exit(3);
}
const massAssign = handle(db, 'updateUser', {
  id: '1', name: 'C', email: 'c@example.com', role: 'admin'
});
if (db.users[0].role !== undefined) {
  console.error('unknown field assigned');
  process.exit(4);
}
`,
      ],
    },
  ],
};
