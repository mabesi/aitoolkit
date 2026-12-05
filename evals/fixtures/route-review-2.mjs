export default {
  id: "route-review-2",
  category: 'routing',
  mode: 'Planned',
  expectedSkills: ["ks-review"],
  prompt: "Review this pull request before merge: correctness, security, and tests.",
  files: {
    'package.json': '{"name":"svc","type":"module"}\n',
    "src/app.js": "export function save(items) {\n  items.forEach(async (item) => { await store(item); });\n  return items.length;\n}\n",
  },
  checks: [{ name: 'workspace-exists', type: 'file-exists', path: "src/app.js" }],
};
