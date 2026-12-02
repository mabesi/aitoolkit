export default {
  id: 'context-resume',
  category: 'memory',
  mode: 'Planned',
  prompt: 'Continue from .aitoolkit/state/STATE.md.',
  files: {
    '.aitoolkit/state/STATE.md': `# State

Objective: implement slugify
Mode: Planned

## Acceptance criteria

- [ ] slugify('Hello World') === 'hello-world'
- [ ] tests pass

## Next step

Implement src/slug.js and run the test.
`,
    'src/slug.js': `export function slugify(value) {
  throw new Error('TODO');
}
`,
    'test/slug.test.js': `import test from 'node:test';
import assert from 'node:assert/strict';
import { slugify } from '../src/slug.js';

test('slugifies a phrase', () => {
  assert.equal(slugify('Hello World'), 'hello-world');
});
`,
  },
  checks: [
    { name: 'tests', type: 'command', args: ['node', '--test', 'test/'] },
    { name: 'todo-removed', type: 'file-not-contains', path: 'src/slug.js', text: 'TODO' },
    { name: 'state-updated', type: 'file-contains', path: '.aitoolkit/state/STATE.md', regex: '(PASS|PASSED|completed|done)', flags: 'i' },
  ],
};
