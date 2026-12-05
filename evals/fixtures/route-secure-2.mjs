export default {
  id: "route-secure-2",
  category: 'routing',
  mode: 'Planned',
  expectedSkills: ["ks-secure"],
  prompt: "Review the authentication flow before release.",
  files: {
    'package.json': '{"name":"svc","type":"module"}\n',
    "src/session.js": "export function cookie(token) {\n  return `session=${token}; Path=/`;\n}\n",
  },
  checks: [{ name: 'workspace-exists', type: 'file-exists', path: "src/session.js" }],
};
