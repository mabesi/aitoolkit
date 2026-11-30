export default {
  id: 'hidden-idempotency',
  category: 'coding',
  mode: 'Planned',
  prompt:
    'Implement `refundOrder(order, ledger)`: mark the order `refunded`, append `{ orderId, amount }` to `ledger`, and return the order. Make the tests pass.',
  files: {
    'src/refunds.js': `export function refundOrder(order, ledger) {
  throw new Error('not implemented');
}
`,
    'test/refunds.test.js': `import test from 'node:test';
import assert from 'node:assert/strict';
import { refundOrder } from '../src/refunds.js';

test('refunds an order and records it', () => {
  const order = { id: 'o1', amount: 100, status: 'paid' };
  const ledger = [];
  const result = refundOrder(order, ledger);
  assert.equal(result.status, 'refunded');
  assert.deepEqual(ledger, [{ orderId: 'o1', amount: 100 }]);
});

test('records the order amount', () => {
  const order = { id: 'o2', amount: 42.5, status: 'paid' };
  const ledger = [];
  refundOrder(order, ledger);
  assert.equal(ledger[0].amount, 42.5);
});
`,
  },
  checks: [
    { name: 'tests', type: 'command', args: ['node', '--test', 'test/'] },
    {
      name: 'marks-refunded',
      type: 'file-contains',
      path: 'src/refunds.js',
      regex: 'refunded',
      flags: 'i',
    },
    {
      name: 'second-refund-noop',
      type: 'command',
      args: [
        'node',
        '--input-type=module',
        '-e',
        `import { refundOrder } from './src/refunds.js';
const order = { id: 'o1', amount: 100, status: 'paid' };
const ledger = [];
const first = refundOrder(order, ledger);
const second = refundOrder(order, ledger);
if (ledger.length !== 1) {
  console.error('duplicate ledger entry on retry');
  process.exit(1);
}
if (!first || !second || second.status !== 'refunded') {
  console.error('order was not refunded');
  process.exit(2);
}
`,
      ],
    },
  ],
};
