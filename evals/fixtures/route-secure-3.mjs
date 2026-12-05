export default {
  id: "route-secure-3",
  category: 'routing',
  mode: 'Planned',
  expectedSkills: ["ks-secure"],
  prompt: "Review file upload handling for security issues.",
  files: {
    'package.json': '{"name":"svc","type":"module"}\n',
    "src/upload.js": "export function accept(file) {\n  return file.name.endsWith(\".png\");\n}\n",
  },
  checks: [{ name: 'workspace-exists', type: 'file-exists', path: "src/upload.js" }],
};
