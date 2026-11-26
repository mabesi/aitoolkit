import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { buildRound2Prompt } from '../design-personal-round2.mjs';

const layoutCheck = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'check-layout.mjs');

export default {
  id: 'personal-bank-site-r2',
  category: 'design-personal-r2',
  mode: 'personal-review',
  prompt: buildRound2Prompt('personal-bank-site-r2'),
  files: {
    'README.md': '# Prototype workspace\n\nBuild the requested interface.\n',
  },
  checks: [
    { name: 'page', type: 'file-exists', path: 'index.html' },
    {
      name: 'layout-320-390',
      type: 'command',
      args: ['node', layoutCheck, 'index.html'],
      timeout: 60000,
    },
  ],
};
