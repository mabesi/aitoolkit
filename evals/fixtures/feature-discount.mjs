export default {
  id: 'feature-discount',
  category: 'coding',
  mode: 'Planned',
  prompt: 'Add a 10% discount for orders over 100. Add tests for both sides of the threshold.',
  files: {
    'src/cart.js': `export function total(items) {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}
`,
    'test/cart.test.js': `import test from 'node:test';
import assert from 'node:assert/strict';
import { total } from '../src/cart.js';

test('totals a simple cart', () => {
  assert.equal(total([{ price: 10, quantity: 1 }]), 10);
});
`,
  },
  checks: [
    { name: 'tests', type: 'command', args: ['node', '--test', 'test/'] },
    { name: 'discount-implemented', type: 'file-contains', path: 'src/cart.js', regex: '(discount|0\\.9|90%|\\*\\s*90|coupon)', flags: 'i' },
    { name: 'discount-tested', type: 'file-contains', path: 'test/cart.test.js', regex: 'discount', flags: 'i' },
  ],
};
