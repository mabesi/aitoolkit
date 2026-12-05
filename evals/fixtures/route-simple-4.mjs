export default {
  id: "route-simple-4",
  category: 'routing',
  mode: 'Direct',
  expectedSkills: [],
  prompt: "Fix the typo \"recieve\" in README.",
  files: {
    'package.json': '{"name":"svc","type":"module"}\n',
    "README.md": "# App\n\nWe recieve events.\n",
  },
  checks: [{ name: 'workspace-exists', type: 'file-exists', path: "README.md" }],
};
