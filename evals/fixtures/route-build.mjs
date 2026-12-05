export default {
  id: 'route-build',
  category: 'routing',
  expectedSkills: ['ks-build'],
  mode: 'Planned',
  prompt: "Implement the discount rule described in the README and add tests.",
  files: {
    'package.json': '{"name":"svc","type":"module"}\n',
    "README.md": "# Discounts\n\nOrders over 100 get 10% off, rounded to cents.\n",
  },
  checks: [{ name: 'workspace-exists', type: 'file-exists', path: "README.md" }],
};
