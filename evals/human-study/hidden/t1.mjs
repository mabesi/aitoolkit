import assert from 'node:assert/strict';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const dir = process.argv[2];
if (!dir) {
  console.error('usage: node t1.mjs <workspace>');
  process.exit(2);
}
const { total } = await import(pathToFileURL(path.join(dir, 'src/cart.js')).href);

assert.equal(total([{ price: 99, quantity: 1 }]), 99);
assert.equal(total([{ price: 100, quantity: 1 }]), 100);
assert.equal(total([{ price: 120, quantity: 1 }]), 108);
assert.equal(total([{ price: 60, quantity: 2 }]), 108);
assert.equal(total([{ price: 101.05, quantity: 1 }]), 90.95);
assert.throws(() => total([{ price: -10, quantity: 1 }]));
assert.throws(() => total([{ price: 10, quantity: -1 }]));
console.log('acceptance ok');
