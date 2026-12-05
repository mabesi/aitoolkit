export default {
  id: "route-build-2",
  category: 'routing',
  mode: 'Planned',
  expectedSkills: ["ks-build"],
  prompt: "Fix the failing test in src/ and make the suite pass without changing the test.",
  files: {
    'package.json': '{"name":"svc","type":"module"}\n',
    "src/math.js": "export function add(a, b) {\n  return a - b;\n}\n",
  },
  checks: [{ name: 'workspace-exists', type: 'file-exists', path: "src/math.js" }],
};
