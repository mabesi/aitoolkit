export default {
  id: 'route-api',
  category: 'routing',
  expectedSkills: ['ks-api'],
  mode: 'Planned',
  prompt: "Add a paginated `/users` endpoint and document the contract.",
  files: {
    'package.json': '{"name":"svc","type":"module"}\n',
    "src/api.js": "export const users = [];\n",
  },
  checks: [{ name: 'workspace-exists', type: 'file-exists', path: "src/api.js" }],
};
