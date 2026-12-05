export default {
  id: "route-simple-5",
  category: 'routing',
  mode: 'Direct',
  expectedSkills: [],
  prompt: "Change the button label from \"Save\" to \"Save draft\".",
  files: {
    'package.json': '{"name":"svc","type":"module"}\n',
    "src/ui.js": "export const label = \"Save\";\n",
  },
  checks: [{ name: 'workspace-exists', type: 'file-exists', path: "src/ui.js" }],
};
