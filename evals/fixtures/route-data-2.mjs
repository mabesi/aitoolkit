export default {
  id: "route-data-2",
  category: 'routing',
  mode: 'Planned',
  expectedSkills: ["ks-data"],
  prompt: "Add an index on orders.created_at and a backfill plan.",
  files: {
    'package.json': '{"name":"svc","type":"module"}\n',
    "README.md": "# Orders\n\nPostgreSQL.\n",
  },
  checks: [{ name: 'workspace-exists', type: 'file-exists', path: "README.md" }],
};
