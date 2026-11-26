import { buildPersonalPrompt } from '../design-personal-prompts.mjs';

export default {
  id: 'personal-crypto-marketplace',
  category: 'design-personal',
  mode: 'personal-review',
  prompt: buildPersonalPrompt('personal-crypto-marketplace'),
  files: {
    'README.md': '# Prototype workspace\n\nBuild the requested interface.\n',
  },
  checks: [{ name: 'page', type: 'file-exists', path: 'index.html' }],
};
