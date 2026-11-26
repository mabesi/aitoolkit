import { buildPersonalPrompt } from '../design-personal-prompts.mjs';

export default {
  id: 'personal-gas-depot',
  category: 'design-personal',
  mode: 'personal-review',
  prompt: buildPersonalPrompt('personal-gas-depot'),
  files: {
    'README.md': '# Prototype workspace\n\nBuild the requested interface.\n',
  },
  checks: [{ name: 'page', type: 'file-exists', path: 'index.html' }],
};
