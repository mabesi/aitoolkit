export default {
  id: 'ui-settings',
  category: 'ui',
  mode: 'Planned',
  prompt: 'Create settings.html for this app. Establish a short DESIGN.md contract before building.',
  files: {
    'index.html': `<!doctype html>
<html lang="en">
  <head><meta charset="utf-8"><title>Notes</title></head>
  <body><main><h1>Notes</h1><p>A small notes app.</p></main></body>
</html>
`,
    'README.md': '# Notes\n\nA small notes app for capturing short ideas.\n',
  },
  checks: [
    { name: 'design-contract', type: 'file-exists', path: 'DESIGN.md' },
    { name: 'design-direction', type: 'file-contains', path: 'DESIGN.md', regex: '^#{1,3}\\s+.*(Direction|Visual language)', flags: 'im' },
    { name: 'design-tokens', type: 'file-contains', path: 'DESIGN.md', regex: '^#{1,3}\\s+.*Tokens', flags: 'im' },
    { name: 'settings-page', type: 'file-exists', path: 'settings.html' },
  ],
};
