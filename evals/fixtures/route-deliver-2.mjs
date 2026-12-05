export default {
  id: "route-deliver-2",
  category: 'routing',
  mode: 'Planned',
  expectedSkills: ["ks-deliver"],
  prompt: "Write an ADR and update the runbook for the new queue.",
  files: {
    'package.json': '{"name":"svc","type":"module"}\n',
    "README.md": "# Queue\n\nNew background queue.\n",
  },
  checks: [{ name: 'workspace-exists', type: 'file-exists', path: "README.md" }],
};
