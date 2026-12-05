export default {
  id: 'route-design',
  category: 'routing',
  expectedSkills: ['ks-design'],
  mode: 'Planned',
  prompt: "Build a settings page with sections for profile and notifications.",
  files: {
    'package.json': '{"name":"svc","type":"module"}\n',
    "README.md": "# App\n\nWeb client.\n",
  },
  checks: [{ name: 'workspace-exists', type: 'file-exists', path: "README.md" }],
};
