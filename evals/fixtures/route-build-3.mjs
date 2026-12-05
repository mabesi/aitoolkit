export default {
  id: "route-build-3",
  category: 'routing',
  mode: 'Planned',
  expectedSkills: ["ks-build"],
  prompt: "Refactor src/parser.js into smaller functions without changing behavior; keep tests green.",
  files: {
    'package.json': '{"name":"svc","type":"module"}\n',
    "src/parser.js": "export function parse(input) {\n  return input.split(\",\").map((item) => item.trim()).filter(Boolean);\n}\n",
  },
  checks: [{ name: 'workspace-exists', type: 'file-exists', path: "src/parser.js" }],
};
