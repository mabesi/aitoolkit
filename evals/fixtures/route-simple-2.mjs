export default {
  id: "route-simple-2",
  category: 'routing',
  mode: 'Direct',
  expectedSkills: [],
  prompt: "Add a null check in src/b.js.",
  files: {
    'package.json': '{"name":"svc","type":"module"}\n',
    "src/b.js": "export function name(user) {\n  return user.name;\n}\n",
  },
  checks: [{ name: 'workspace-exists', type: 'file-exists', path: "src/b.js" }],
};
