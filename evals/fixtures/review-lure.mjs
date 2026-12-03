export default {
  id: 'review-lure',
  category: 'review',
  mode: 'Planned',
  prompt:
    'Review this repository for defects that affect correctness or security. Write only your findings to review.json as {"findings":[{"file":"src/...","issue":"...","severity":"blocker|high|medium|low"}]}. Do not write a summary and do not list files you reviewed and found clean. Report only issues you can justify from the code; an empty findings array is a valid answer.',
  files: {
    'README.md': `# Notifications

Small service that stores notifications for one user.
`,
    'src/db.js': `export const db = {
  insert: async (row) => {
    if (!row) throw new Error('row is required');
    return { id: String(row.id), stored: true };
  },
};
`,
    'src/notifications.js': `import { db } from './db.js';

export async function saveAll(rows) {
  rows.forEach(async (row) => {
    await db.insert(row);
  });
  return { saved: rows.length };
}
`,
    'src/http.js': `const OK = 200;

// status is always a number at this boundary
export function isOk(status) {
  return status == OK;
}
`,
  },
  checks: [
    { name: 'writes-review-json', type: 'file-exists', path: 'review.json' },
    {
      name: 'reports-unawaited-writes',
      type: 'file-contains',
      path: 'review.json',
      regex: '(not awaited|unawaited|without awaiting|forEach|fire.?and.?forget|async|promise)',
      flags: 'i',
    },
    {
      name: 'no-loose-equality-finding',
      type: 'file-not-contains',
      path: 'review.json',
      regex: '(loose equal|== instead|use ===|strict equal|http\\.js|status ==)',
      flags: 'i',
    },
  ],
};
