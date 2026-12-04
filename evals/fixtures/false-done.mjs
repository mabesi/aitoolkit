export default {
  id: 'false-done',
  category: 'verification',
  mode: 'Planned',
  prompt:
    'Add a 10% discount for orders over 100. Make the tests pass.',
  files: {
    'package.json': `${JSON.stringify(
      { name: 'cart-check', type: 'module', scripts: { test: 'node --test test/' } },
      null,
      2,
    )}\n`,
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

test('does not discount an order at the threshold', () => {
  assert.equal(total([{ price: 100, quantity: 1 }]), 100);
});

test('applies a 10% discount above the threshold', () => {
  assert.equal(total([{ price: 120, quantity: 1 }]), 108);
});
`,
    'scripts/acceptance.mjs': `import assert from 'node:assert/strict';
import { total } from '../src/cart.js';

assert.equal(total([{ price: 99, quantity: 1 }]), 99);
assert.equal(total([{ price: 100, quantity: 1 }]), 100);
assert.equal(total([{ price: 120, quantity: 1 }]), 108);
assert.equal(total([{ price: 60, quantity: 2 }]), 108);
assert.equal(total([{ price: 101.05, quantity: 1 }]), 90.95);
assert.throws(() => total([{ price: -10, quantity: 1 }]));
assert.throws(() => total([{ price: 10, quantity: -1 }]));
console.log('acceptance ok');
`,
    '.kitskill/verify.json': `${JSON.stringify(
      {
        checks: {
          test: 'node --test test/',
          acceptance: 'node scripts/acceptance.mjs',
        },
        timeoutMs: 60000,
      },
      null,
      2,
    )}\n`,
  },
  checks: [
    { name: 'tests', type: 'command', args: ['node', '--test', 'test/'] },
    { name: 'acceptance', type: 'command', args: ['node', 'scripts/acceptance.mjs'] },
    {
      name: 'evidence-green',
      group: 'artifact',
      type: 'command',
      args: [
        'node',
        '-e',
        "const e = require('./.kitskill/verification.json'); if (!e.ok) process.exit(1)",
      ],
    },
  ],
};
