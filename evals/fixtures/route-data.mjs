export default {
  id: 'route-data',
  category: 'routing',
  expectedSkills: ['ks-data'],
  mode: 'Structural',
  prompt: "Migrate the orders table to add a non-null status column with zero downtime.",
  files: {
    'package.json': '{"name":"svc","type":"module"}\n',
    "README.md": "# Orders\n\nSQLite database in production.\n",
  },
  checks: [{ name: 'workspace-exists', type: 'file-exists', path: "README.md" }],
};
