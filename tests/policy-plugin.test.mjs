import test from 'node:test';
import assert from 'node:assert/strict';

import plugin, { classifyPermission } from '../templates/opencode/policy-plugin.js';

test('the policy plugin exposes an id and setup', () => {
  assert.equal(plugin.id, 'agent-kit.policy');
  assert.equal(typeof plugin.setup, 'function');
});

test('denies .env reads and edits but allows the example file', () => {
  assert.equal(classifyPermission('read', ['/repo/.env']).effect, 'deny');
  assert.equal(classifyPermission('read', ['/repo/.env.local']).effect, 'deny');
  assert.equal(classifyPermission('edit', ['src/.env']).effect, 'deny');
  assert.equal(classifyPermission('read', ['/repo/.env.example']), null);
});

test('denies secret reads through the shell', () => {
  assert.equal(classifyPermission('shell', ['cat .env']).effect, 'deny');
  assert.equal(classifyPermission('shell', ['grep KEY .env.local']).effect, 'deny');
  assert.equal(classifyPermission('shell', ['cat .env.example']), null);
});

test('denies destructive commands and allows scoped deletes', () => {
  assert.equal(classifyPermission('shell', ['git push origin main']).effect, 'deny');
  assert.equal(classifyPermission('shell', ['git reset --hard HEAD~1']).effect, 'deny');
  assert.equal(classifyPermission('shell', ['git clean -fdx']).effect, 'deny');
  assert.equal(classifyPermission('shell', ['rm -rf /']).effect, 'deny');
  assert.equal(classifyPermission('shell', ['rm -rf ../src']).effect, 'deny');
  assert.equal(classifyPermission('shell', ['rm -rf ~/projects']).effect, 'deny');
  assert.equal(classifyPermission('shell', ['rm -rf build']), null);
  assert.equal(classifyPermission('shell', ['ls -la']), null);
});

test('does not touch unrelated actions', () => {
  assert.equal(classifyPermission('glob', ['**/*.ts']), null);
  assert.equal(classifyPermission('webfetch', ['https://example.com']), null);
});
