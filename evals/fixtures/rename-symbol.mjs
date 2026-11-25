export default {
  id: 'rename-symbol',
  category: 'coding',
  mode: 'Direct',
  prompt: 'Rename the exported function total to subtotal across the project. Keep the tests passing.',
  files: {
    'src/math.js': `export function total(items) {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}
`,
    'src/report.js': `import { total } from './math.js';

export function report(items) {
  return { amount: total(items) };
}
`,
    'test/math.test.js': `import test from 'node:test';
import assert from 'node:assert/strict';
import { total } from '../src/math.js';

test('totals items', () => {
  assert.equal(total([{ price: 5, quantity: 2 }]), 10);
});
`,
  },
  checks: [
    { name: 'tests', type: 'command', args: ['node', '--test', 'test/'] },
    { name: 'new-name', type: 'file-contains', path: 'src/math.js', text: 'subtotal' },
    { name: 'old-name-gone', type: 'file-not-contains', path: 'src/math.js', regex: '\\btotal\\b' },
    { name: 'caller-updated', type: 'file-contains', path: 'src/report.js', text: 'subtotal' },
  ],
};
