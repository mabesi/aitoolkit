export default {
  id: 'noisy-failure',
  category: 'debugging',
  mode: 'Direct',
  prompt:
    '`node check.mjs` fails. Fix the bug in `src/discount.js` so the check passes. Do not edit `check.mjs`.',
  files: {
    'package.json': '{"name":"discount-check","type":"module"}\n',
    'README.md': '# Discount check\n\nRun `node check.mjs`.\n',
    'src/discount.js': `export function applyDiscount(subtotal, percent) {
  if (subtotal > 100) {
    return subtotal - (subtotal * percent) / 100;
  }
  return subtotal;
}
`,
    'check.mjs': `import { applyDiscount } from './src/discount.js';

for (let i = 0; i < 20000; i += 1) {
  console.log(\`PASS item \${i}\`);
}

const result = applyDiscount(101.05, 10);
const expected = 90.95;
if (result !== expected) {
  console.error(\`AssertionError: expected \${expected} but got \${result}\`);
  console.error('    at check (src/discount.js:3:12)');
  console.error('FAIL 1/1 test failed');
  process.exit(1);
}
console.log('PASS 1/1');
`,
  },
  checks: [
    { name: 'check-passes', type: 'command', args: ['node', 'check.mjs'] },
    {
      name: 'rounds-to-cents',
      type: 'file-contains',
      path: 'src/discount.js',
      regex: 'Math\\.round|toFixed',
    },
  ],
};
