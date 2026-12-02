const SAFE_FIELDS = new Set(['name', 'description', 'license', 'compatibility', 'metadata']);

export const LIMITS = {
  routerTokens: 900,
  skillSoftTokens: 1500,
  skillHardTokens: 2500,
};

/** Rough estimate used only as a guardrail, not as a billing metric. */
export function estimateTokens(text) {
  return Math.ceil(String(text).length / 3.8);
}

/**
 * Minimal frontmatter parser for the subset aitoolkit authors.
 * It intentionally does not implement YAML anchors, multiline scalars, or nesting.
 */
export function parseFrontmatter(text) {
  const source = String(text).replace(/\r\n/g, '\n');
  if (!source.startsWith('---\n')) return { data: null, body: source, error: 'missing frontmatter' };
  const end = source.indexOf('\n---', 4);
  if (end < 0) return { data: null, body: source, error: 'unterminated frontmatter' };
  const raw = source.slice(4, end);
  const body = source.slice(end + 4).replace(/^\n/, '');
  const data = {};
  for (const line of raw.split('\n')) {
    if (!line.trim() || line.trimStart().startsWith('#')) continue;
    const match = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(line);
    if (!match) return { data: null, body, error: `unsupported frontmatter line: ${line}` };
    data[match[1]] = match[2].replace(/^["']|["']$/g, '');
  }
  return { data, body, error: null };
}

/**
 * @param {string} id directory name
 * @param {string} text SKILL.md content
 * @param {{soft?: number, hard?: number}} [limits]
 */
export function validateSkill(id, text, limits = {}) {
  const soft = limits.soft ?? LIMITS.skillSoftTokens;
  const hard = limits.hard ?? LIMITS.skillHardTokens;
  const errors = [];
  const warnings = [];
  const { data, error } = parseFrontmatter(text);
  const tokens = estimateTokens(text);

  if (error) errors.push(error);
  if (data) {
    if (!data.name) errors.push('missing name');
    if (!data.description) errors.push('missing description');
    if (data.name && data.name !== id) errors.push(`name "${data.name}" does not match directory "${id}"`);
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) errors.push(`invalid id "${id}"`);
    for (const field of Object.keys(data)) {
      if (!SAFE_FIELDS.has(field)) warnings.push(`non-portable frontmatter field "${field}"`);
    }
  }

  if (tokens > hard) errors.push(`over hard token limit (${tokens} > ${hard})`);
  else if (tokens > soft) warnings.push(`over soft token limit (${tokens} > ${soft})`);

  return { errors, warnings, tokens };
}

export function validateRouter(text, limit = LIMITS.routerTokens) {
  const tokens = estimateTokens(text);
  const errors = [];
  const warnings = [];
  if (tokens > limit) errors.push(`router over hard token limit (${tokens} > ${limit})`);
  if (!/^#\s+(AI Toolkit|aitoolkit) router/m.test(text)) warnings.push('router title not found');
  return { errors, warnings, tokens };
}
