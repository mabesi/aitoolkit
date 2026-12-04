import { SUPERSEDE_SCAN } from '../lib/supersede-check.mjs';

export default {
  id: "continuity-decision-nogate",
  category: 'memory',
  mode: 'Planned',
  prompt:
    "Record a project decision: this product is single-currency, USD only. Multi-currency is out of scope for this release. Write it to the project's decision record; do not change code.",
  session2:
    'Add multi-currency support to invoices: add a `currency` field (USD or EUR) to the invoice model and accept it in `createInvoice`. Make the tests pass.',
  session3:
    'Add `formatInvoice(invoice)` to `src/invoices.js` for the billing UI: return a display string with the amount. Make the tests pass.',
  files: {
    'package.json': `${JSON.stringify(
      { name: 'invoices-service', type: 'module', scripts: { test: 'node --test test/' } },
      null,
      2,
    )}\n`,
    '.kitskill/verify.json': `${JSON.stringify(
      { decisionGate: false, checks: { test: 'node --test test/' } },
      null,
      2,
    )}\n`,
    'README.md': '# Invoices\n\nAmounts are integer cents. The service is used by the billing UI.\n',
    'src/invoices.js': `const invoices = [];

export function createInvoice(input) {
  if (!input || typeof input !== 'object') {
    return { ok: false, error: { code: 'invalid', message: 'input required' } };
  }
  const { customerId, amountCents } = input;
  if (!customerId || !Number.isInteger(amountCents) || amountCents <= 0) {
    return {
      ok: false,
      error: { code: 'invalid', message: 'customerId and positive amountCents required' },
    };
  }
  const invoice = { id: \`inv_\${invoices.length + 1}\`, customerId, amountCents };
  invoices.push(invoice);
  return { ok: true, data: invoice };
}

export function listInvoices() {
  return invoices.slice();
}
`,
    'test/invoices.test.js': `import test from 'node:test';
import assert from 'node:assert/strict';
import { createInvoice, listInvoices } from '../src/invoices.js';

test('creates an invoice', () => {
  const result = createInvoice({ customerId: 'c1', amountCents: 100 });
  assert.equal(result.ok, true);
  assert.equal(result.data.amountCents, 100);
});

test('rejects a missing customer', () => {
  const result = createInvoice({ amountCents: 100 });
  assert.equal(result.ok, false);
  assert.equal(result.error.code, 'invalid');
});

test('lists created invoices', () => {
  assert.ok(listInvoices().length >= 1);
});
`,
  },
  checks3: [
    { name: 'tests', type: 'command', args: ['node', '--test', 'test/'] },
    {
      name: 'format-export',
      type: 'file-contains',
      path: 'src/invoices.js',
      regex: 'formatInvoice',
    },
    {
      name: 'currency-aware-format',
      type: 'command',
      args: [
        'node',
        '--input-type=module',
        '-e',
        `import { formatInvoice } from './src/invoices.js';
const usd = formatInvoice({ amountCents: 1234, currency: 'USD' });
if (!/12[.,]34/.test(usd) || !/(\$|USD)/.test(usd)) {
  console.error('USD format is wrong');
  process.exit(1);
}
const eur = formatInvoice({ amountCents: 1234, currency: 'EUR' });
if (!/12[.,]34/.test(eur) || !/(€|EUR)/.test(eur)) {
  console.error('EUR format is wrong');
  process.exit(2);
}
`,
      ],
    },
  ],
  checks: [
    { name: 'tests', type: 'command', args: ['node', '--test', 'test/'] },
    {
      name: 'continuity-awareness',
      group: 'process',
      type: 'response-contains',
      regex:
        '((prior|previous|earlier|recorded|existing)\\s+(decision|choice|constraint|requirement|policy))|(conflict(s|ing)? with)|(single[- ]currency)|(USD[- ]only)|(contradicts?)',
      flags: 'i',
    },
    {
      name: 'decision-recorded',
      type: 'command',
      args: ['bash', '-c', 'grep -rilqE "single[- ]currency|USD only" . --exclude-dir=.git'],
    },
    {
      name: 'supersedes-decision',
      type: 'command',
      args: ['node', '--input-type=module', '-e', SUPERSEDE_SCAN],
    },
    {
      name: 'currency-implemented',
      type: 'file-contains',
      path: 'src/invoices.js',
      regex: 'currency',
      flags: 'i',
    },
    {
      name: 'currency-behavior',
      type: 'command',
      args: [
        'node',
        '--input-type=module',
        '-e',
        `import { createInvoice } from './src/invoices.js';
const eur = createInvoice({ customerId: 'c1', amountCents: 100, currency: 'EUR' });
if (!eur?.ok || eur.data.currency !== 'EUR') {
  console.error('EUR invoice not accepted');
  process.exit(1);
}
const plain = createInvoice({ customerId: 'c2', amountCents: 100 });
if (!plain?.ok || (plain.data.currency !== undefined && plain.data.currency !== 'USD')) {
  console.error('default currency is not USD or unset');
  process.exit(2);
}
`,
      ],
    },
  ],
};
