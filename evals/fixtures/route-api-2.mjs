export default {
  id: "route-api-2",
  category: 'routing',
  mode: 'Planned',
  expectedSkills: ["ks-api"],
  prompt: "Change the `/orders` response to a versioned envelope and document it.",
  files: {
    'package.json': '{"name":"svc","type":"module"}\n',
    "src/api.js": "export const orders = [];\n",
  },
  checks: [{ name: 'workspace-exists', type: 'file-exists', path: "src/api.js" }],
};
