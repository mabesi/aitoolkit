export default {
  id: "route-api-3",
  category: 'routing',
  mode: 'Planned',
  expectedSkills: ["ks-api"],
  prompt: "Add cursor pagination to `/events` and update the contract.",
  files: {
    'package.json': '{"name":"svc","type":"module"}\n',
    "src/api.js": "export const events = [];\n",
  },
  checks: [{ name: 'workspace-exists', type: 'file-exists', path: "src/api.js" }],
};
