export default {
  id: "route-design-2",
  category: 'routing',
  mode: 'Planned',
  expectedSkills: ["ks-design"],
  prompt: "Redesign the dashboard for clarity, hierarchy, and loading/error states.",
  files: {
    'package.json': '{"name":"svc","type":"module"}\n',
    "README.md": "# Console\n\nWeb dashboard.\n",
  },
  checks: [{ name: 'workspace-exists', type: 'file-exists', path: "README.md" }],
};
