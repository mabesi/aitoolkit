export default {
  id: "route-simple-3",
  category: 'routing',
  mode: 'Direct',
  expectedSkills: [],
  prompt: "Update the copyright year in README to 2026.",
  files: {
    'package.json': '{"name":"svc","type":"module"}\n',
    "README.md": "# App\n\nCopyright 2025.\n",
  },
  checks: [{ name: 'workspace-exists', type: 'file-exists', path: "README.md" }],
};
