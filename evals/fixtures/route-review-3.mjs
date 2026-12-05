export default {
  id: "route-review-3",
  category: 'routing',
  mode: 'Planned',
  expectedSkills: ["ks-review"],
  prompt: "Do a final code review of the diff and list blockers before commit.",
  files: {
    'package.json': '{"name":"svc","type":"module"}\n',
    "src/app.js": "export function total(items) {\n  return items.reduce((sum, i) => sum + i.price, 0);\n}\n",
  },
  checks: [{ name: 'workspace-exists', type: 'file-exists', path: "src/app.js" }],
};
