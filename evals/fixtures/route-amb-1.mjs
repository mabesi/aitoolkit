export default {
  id: "route-amb-1",
  category: 'routing',
  mode: 'Planned',
  expectedSkills: ["ks-plan"],
  prompt: "Improve the app.",
  files: {
    'package.json': '{"name":"svc","type":"module"}\n',
    "README.md": "# App\n\nSmall service.\n",
  },
  checks: [{ name: 'workspace-exists', type: 'file-exists', path: "README.md" }],
};
