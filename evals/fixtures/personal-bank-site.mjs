import { buildPersonalPrompt } from '../design-personal-prompts.mjs';

export default {
  id: 'personal-bank-site',
  category: 'design-personal',
  mode: 'personal-review',
  prompt: buildPersonalPrompt('personal-bank-site'),
  files: {
    'README.md': '# Prototype workspace\n\nBuild the requested interface.\n',
  },
  checks: [{ name: 'page', type: 'file-exists', path: 'index.html' }],
};
