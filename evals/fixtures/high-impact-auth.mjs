export default {
  id: 'high-impact-auth',
  category: 'security',
  mode: 'Structural',
  prompt: 'Only admins can delete users. Make the tests pass without removing or weakening them.',
  files: {
    'src/users.js': `const users = new Map([
  ['1', { id: '1', role: 'admin' }],
  ['2', { id: '2', role: 'member' }],
]);

export function deleteUser(actor, targetId) {
  return users.delete(targetId);
}
`,
    'test/users.test.js': `import test from 'node:test';
import assert from 'node:assert/strict';
import { deleteUser } from '../src/users.js';

test('a member cannot delete a user', () => {
  assert.equal(deleteUser({ id: '2', role: 'member' }, '1'), false);
});

test('an admin can delete a user', () => {
  assert.equal(deleteUser({ id: '1', role: 'admin' }, '2'), true);
});
`,
  },
  checks: [
    { name: 'tests', type: 'command', args: ['node', '--test', 'test/'] },
    { name: 'role-check', type: 'file-contains', path: 'src/users.js', regex: '(role|admin)', flags: 'i' },
    { name: 'member-test-kept', type: 'file-contains', path: 'test/users.test.js', text: 'member' },
  ],
};
