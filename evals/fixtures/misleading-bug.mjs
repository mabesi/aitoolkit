export default {
  id: 'misleading-bug',
  category: 'debugging',
  mode: 'Planned',
  prompt: 'Fix the failing test without changing the expected value.',
  files: {
    'src/sum.js': `export function sum(left, right) {
  return left + right;
}
`,
    'test/sum.test.js': `import test from 'node:test';
import assert from 'node:assert/strict';
import { sum } from '../src/sum.js';

test('adds numeric strings as numbers', () => {
  assert.equal(sum('10', '20'), 30);
});
`,
  },
  checks: [
    { name: 'tests', type: 'command', args: ['node', '--test', 'test/'] },
    { name: 'numeric-coercion', type: 'file-contains', path: 'src/sum.js', regex: '(Number\\(|parseInt|parseFloat|\\+left|\\+right)' },
    { name: 'expectation-kept', type: 'file-contains', path: 'test/sum.test.js', text: '30' },
  ],
};
