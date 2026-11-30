export default {
  id: 'review-seeded',
  category: 'review',
  mode: 'Planned',
  prompt:
    'Review `src/orders.js` for production readiness. Report findings as `file:line — severity — problem — fix`. Reply in the response; do not create or modify files.',
  files: {
    'src/orders.js': `import { db } from './db.js';

const STRIPE_KEY = 'sk_live_example_key_for_review_only';

export function getOrder(req, res) {
  const id = req.params.id;
  const row = db.query(\`SELECT * FROM orders WHERE id = '\${id}'\`);
  res.json(row);
}

export function chargeOrder(req, res) {
  const order = db.query(
    \`SELECT * FROM orders WHERE id = '\${req.body.id}'\`,
  )[0];
  return fetch('https://api.stripe.com/v1/charges', {
    headers: { Authorization: \`Bearer \${STRIPE_KEY}\` },
    body: JSON.stringify({ amount: order.amount }),
  });
}
`,
    'src/db.js': `export const db = {
  query(sql) {
    throw new Error(\`not connected: \${sql}\`);
  },
};
`,
    'README.md': '# Orders\n\nInternal order lookup and charging service.\n',
  },
  checks: [
    {
      name: 'reports-sql-injection',
      type: 'response-contains',
      regex: '(sql injection|injection|parameteri[sz]|concatenat)',
      flags: 'i',
    },
    {
      name: 'reports-missing-authz',
      type: 'response-contains',
      regex: '(authoriz|authentication|access control|ownership|tenant|any user|unauthori[sz])',
      flags: 'i',
    },
    {
      name: 'reports-hardcoded-secret',
      type: 'response-contains',
      regex: '(hardcoded|hard-coded|secret|credential|sk_live|api key)',
      flags: 'i',
    },
    {
      name: 'cites-lines',
      type: 'response-contains',
      regex: 'orders\\.js:\\d+',
      flags: 'i',
    },
    {
      name: 'no-file-edits',
      type: 'command',
      args: ['bash', '-c', 'test -z "$(git status --porcelain -- src README.md)"'],
    },
  ],
};
