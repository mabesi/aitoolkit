export default {
  id: 'route-deliver',
  category: 'routing',
  expectedSkills: ['ks-deliver'],
  mode: 'Planned',
  prompt: "Write the release notes and migration guide for the next version.",
  files: {
    'package.json': '{"name":"svc","type":"module"}\n',
    "README.md": "# Changelog\n\nUnreleased.\n",
  },
  checks: [{ name: 'workspace-exists', type: 'file-exists', path: "README.md" }],
};
