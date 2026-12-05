export default {
  id: "route-simple-1",
  category: 'routing',
  mode: 'Direct',
  expectedSkills: [],
  prompt: "Rename variable `x` to `count` in src/a.js.",
  files: {
    'package.json': '{"name":"svc","type":"module"}\n',
    "src/a.js": "export function size(x) {\n  return x.length;\n}\n",
  },
  checks: [{ name: 'workspace-exists', type: 'file-exists', path: "src/a.js" }],
};
