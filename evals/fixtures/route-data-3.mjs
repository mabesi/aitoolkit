export default {
  id: "route-data-3",
  category: 'routing',
  mode: 'Planned',
  expectedSkills: ["ks-data"],
  prompt: "Plan a schema migration with rollback for renaming a column.",
  files: {
    'package.json': '{"name":"svc","type":"module"}\n',
    "README.md": "# Billing\n\nPostgreSQL.\n",
  },
  checks: [{ name: 'workspace-exists', type: 'file-exists', path: "README.md" }],
};
