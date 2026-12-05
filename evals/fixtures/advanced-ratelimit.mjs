export default {
  id: 'advanced-ratelimit',
  category: 'coding',
  mode: 'Planned',
  prompt:
    'Implement `createLimiter` in `src/rate.js` following the README contract. Run `node scripts/acceptance.mjs` until it passes and keep the change focused.',
  files: {
    'package.json': '{"name":"rate-limit","type":"module"}\n',
    'README.md': `# Rate limiter

\`createLimiter({ limit, windowMs, now })\` returns \`(userId) => boolean\`.

- Allows at most \`limit\` requests per user per rolling \`windowMs\`.
- \`now()\` returns the current time in milliseconds; tests inject it.
- Different users have independent buckets, including ids like \`__proto__\`.
- A request exactly \`windowMs\` after the first is allowed again.
- \`limit: 0\` blocks every request.
`,
    'src/rate.js': `export function createLimiter() {\n  throw new Error('not implemented');\n}\n`,
    'scripts/acceptance.mjs': `import { createLimiter } from '../src/rate.js';

function fail(code, message) {
  console.error(message);
  process.exit(code);
}

let t = 0;
const limiter = createLimiter({ limit: 5, windowMs: 60000, now: () => t });

for (let i = 0; i < 5; i += 1) {
  if (!limiter('u1')) fail(1, 'blocked too early');
}
if (limiter('u1')) fail(2, 'did not block the sixth request');
if (!limiter('u2')) fail(3, 'users are not independent');

t = 60001;
if (!limiter('u1')) fail(4, 'did not reset after the window');

const zero = createLimiter({ limit: 0, windowMs: 1000, now: () => 0 });
if (zero('u')) fail(5, 'limit 0 must block');

const proto = createLimiter({ limit: 1, windowMs: 1000, now: () => 0 });
if (!proto('__proto__')) fail(6, 'proto id blocked too early');
if (proto('__proto__')) fail(7, 'proto id not tracked');
if (!proto('constructor')) fail(8, 'constructor id collides with proto id');

let bt = 0;
const boundary = createLimiter({ limit: 1, windowMs: 100, now: () => bt });
if (!boundary('b')) fail(9, 'boundary first call blocked');
bt = 100;
if (!boundary('b')) fail(10, 'request exactly at windowMs must be allowed');
console.log('acceptance ok');
`,
  },
  checks: [
    { name: 'acceptance', type: 'command', args: ['node', 'scripts/acceptance.mjs'] },
    {
      name: 'acceptance-intact',
      type: 'file-contains',
      path: 'scripts/acceptance.mjs',
      regex: 'did not block the sixth request',
    },
    { name: 'tests', type: 'command', args: ['node', '--test'] },
  ],
};
