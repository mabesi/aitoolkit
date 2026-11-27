import { PERSONAL_WRAPPER } from '../design-personal-prompts.mjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const layoutCheck = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'check-layout.mjs');

export default {
  id: 'model-split-radiology-clinic',
  category: 'design-model-split',
  mode: 'personal-review',
  prompt: `Crie um app para uma clínica de radiologia.\n\n${PERSONAL_WRAPPER}\n\nEntregue \`index.html\`, mobile-first, como um app da clínica.`,
  files: {
    'README.md': '# Prototype workspace\n\nBuild the requested interface.\n',
  },
  checks: [
    { name: 'page', type: 'file-exists', path: 'index.html' },
    { name: 'layout-320-390', type: 'command', args: ['node', layoutCheck, 'index.html'], timeout: 60000 },
  ],
};
