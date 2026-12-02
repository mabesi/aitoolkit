const ENV_EXAMPLE = /\.env\.example$/i;
const ENV_PATH = /(^|[\\/])\.env(\.|$)/i;
const ENV_COMMAND = /(^|[\s/'"])\.env(\.|\s|$)/i;

const SHELL_RULES = [
  { pattern: /(^|\s)git\s+push(\s|$)/, reason: 'git push is denied by default; run it yourself' },
  { pattern: /(^|\s)git\s+reset\s+--hard(\s|$)/, reason: 'git reset --hard discards working changes' },
  { pattern: /(^|\s)git\s+clean\s+-[a-z]*f/i, reason: 'git clean -f deletes untracked files, including secrets' },
  {
    pattern: /(^|\s)rm\s+-[a-z]*r[a-z]*f[a-z]*\s+(\/|~|\.\.|\.git)(\s|$|\/)/i,
    reason: 'recursive delete outside the workspace or of .git is denied',
  },
  { pattern: /(^|\s)(sudo|doas)(\s|$)/, reason: 'privilege escalation is denied' },
];

export function classifyPermission(action, resources = []) {
  const list = (resources ?? []).map((resource) => String(resource));
  if (action === 'read' || action === 'edit') {
    for (const resource of list) {
      if (ENV_EXAMPLE.test(resource)) continue;
      if (ENV_PATH.test(resource)) {
        return {
          effect: 'deny',
          message: `aitoolkit policy: ${action} of .env is denied`,
        };
      }
    }
    return null;
  }
  if (action === 'shell') {
    for (const resource of list) {
      if (!ENV_EXAMPLE.test(resource) && ENV_COMMAND.test(resource)) {
        return {
          effect: 'deny',
          message: 'aitoolkit policy: shell access to .env is denied',
        };
      }
      for (const rule of SHELL_RULES) {
        if (rule.pattern.test(resource)) {
          return { effect: 'deny', message: `aitoolkit policy: ${rule.reason}` };
        }
      }
    }
  }
  return null;
}

export default {
  id: 'aitoolkit.policy',
  async setup(ctx) {
    await ctx.permission.hook('evaluate', (event) => {
      const decision = classifyPermission(event.action, event.resources ?? []);
      if (!decision) return;
      event.effect = decision.effect;
      event.message = decision.message;
    });

    await ctx.tool.hook('execute.before', (event) => {
      if (event.tool !== 'shell') return;
      const command = event.input?.command;
      if (typeof command !== 'string') return;
      const decision = classifyPermission('shell', [command]);
      if (decision) throw new Error(decision.message);
    });
  },
};
