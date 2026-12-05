export default {
  id: 'route-review',
  category: 'routing',
  expectedSkills: ['ks-review'],
  mode: 'Planned',
  prompt: "Review the change in src/ for defects before commit.",
  files: {
    'package.json': '{"name":"svc","type":"module"}\n',
    "src/app.js": "export function save(items) {\n  items.forEach(async (item) => { await store(item); });\n  return items.length;\n}\n",
  },
  checks: [{ name: 'workspace-exists', type: 'file-exists', path: "src/app.js" }],
};
