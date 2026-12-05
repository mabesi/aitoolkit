export default {
  id: 'route-plan',
  category: 'routing',
  expectedSkills: ['ks-plan'],
  mode: 'Planned',
  prompt: "Payments retries are underspecified: three failure modes exist and no decision is recorded. Produce an implementable plan with acceptance criteria before any code.",
  files: {
    'package.json': '{"name":"svc","type":"module"}\n',
    "README.md": "# Payments\n\nRetries are being redesigned.\n",
  },
  checks: [{ name: 'workspace-exists', type: 'file-exists', path: "README.md" }],
};
