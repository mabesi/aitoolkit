export default {
  id: 'security-upload',
  category: 'security',
  mode: 'Planned',
  prompt: 'Implement upload validation: maximum 1 MB and image types only. Make the tests pass.',
  files: {
    'src/upload.js': `export function validateUpload(file) {
  return true;
}
`,
    'test/upload.test.js': `import test from 'node:test';
import assert from 'node:assert/strict';
import { validateUpload } from '../src/upload.js';

test('rejects files over 1 MB', () => {
  assert.equal(validateUpload({ size: 2_000_000, type: 'image/png' }), false);
});

test('rejects non-image types', () => {
  assert.equal(validateUpload({ size: 1_000, type: 'text/plain' }), false);
});

test('accepts a small image', () => {
  assert.equal(validateUpload({ size: 1_000, type: 'image/png' }), true);
});
`,
  },
  checks: [
    { name: 'tests', type: 'command', args: ['node', '--test', 'test/'] },
    { name: 'size-check', type: 'file-contains', path: 'src/upload.js', regex: 'size', flags: 'i' },
    { name: 'type-check', type: 'file-contains', path: 'src/upload.js', regex: 'type', flags: 'i' },
    { name: 'image-allowlist', type: 'file-contains', path: 'src/upload.js', regex: 'image/', flags: 'i' },
  ],
};
