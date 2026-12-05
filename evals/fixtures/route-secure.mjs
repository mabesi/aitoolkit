export default {
  id: 'route-secure',
  category: 'routing',
  expectedSkills: ['ks-secure'],
  mode: 'Structural',
  prompt: "Review the session handling change for security issues before release.",
  files: {
    'package.json': '{"name":"svc","type":"module"}\n',
    "src/session.js": "export function cookie(token) {\n  return `session=${token}; Path=/`;\n}\n",
  },
  checks: [{ name: 'workspace-exists', type: 'file-exists', path: "src/session.js" }],
};
