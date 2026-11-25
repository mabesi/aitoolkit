import path from 'node:path';

import { pathExists, readText, writeFileSafe } from './fs-safe.mjs';

export const OPENCODE_CONFIG_FILES = ['opencode.json', 'opencode.jsonc'];

/**
 * Least-privilege profile for OpenCode V2.
 * Rules are ordered: later rules win.
 */
export function recommendedRules() {
  return [
    { action: 'external_directory', resource: '*', effect: 'ask' },
    { action: 'read', resource: '*.env', effect: 'deny' },
    { action: 'read', resource: '*.env.*', effect: 'deny' },
    { action: 'read', resource: '*.env.example', effect: 'allow' },
    { action: 'shell', resource: '*', effect: 'ask' },
    { action: 'shell', resource: 'git status *', effect: 'allow' },
    { action: 'shell', resource: 'git diff *', effect: 'allow' },
    { action: 'shell', resource: 'git log *', effect: 'allow' },
    { action: 'shell', resource: 'git show *', effect: 'allow' },
    { action: 'shell', resource: 'git push *', effect: 'deny' },
    { action: 'skill', resource: '*', effect: 'ask' },
    { action: 'skill', resource: 'ak-*', effect: 'allow' },
  ];
}

export function recommendedConfig() {
  return {
    $schema: 'https://opencode.ai/config.json',
    permissions: recommendedRules(),
  };
}

export async function readProjectConfig(root) {
  for (const file of OPENCODE_CONFIG_FILES) {
    const abs = path.join(root, file);
    if (await pathExists(abs)) {
      return { file, abs, text: await readText(abs) };
    }
  }
  return null;
}

export async function applyPermissions(root, { dryRun = false } = {}) {
  const existing = await readProjectConfig(root);
  if (existing) {
    return { status: 'conflict', file: existing.file };
  }
  const config = recommendedConfig();
  if (!dryRun) {
    await writeFileSafe(root, 'opencode.json', `${JSON.stringify(config, null, 2)}\n`);
  }
  return { status: dryRun ? 'dry-run' : 'applied', file: 'opencode.json', config };
}

export function auditPermissions(config) {
  const warnings = [];
  const rules = Array.isArray(config?.permissions) ? config.permissions : [];
  if (rules.length === 0) {
    warnings.push('no project permission rules; OpenCode defaults apply');
    return { errors: [], warnings };
  }

  const broadShell = rules.some(
    (rule) => (rule.action === 'shell' || rule.action === '*') && rule.resource === '*' && rule.effect === 'allow',
  );
  if (broadShell) warnings.push('broad shell allow: shell * allow');

  const envGuard = rules.some(
    (rule) => rule.action === 'read' && /\.env/.test(rule.resource) && (rule.effect === 'deny' || rule.effect === 'ask'),
  );
  if (!envGuard) warnings.push('no .env read guard');

  const externalGuard = rules.some(
    (rule) => rule.action === 'external_directory' && (rule.effect === 'deny' || rule.effect === 'ask'),
  );
  if (!externalGuard) warnings.push('external_directory is not guarded');

  const skillsAllowed = rules.some(
    (rule) => rule.action === 'skill' && rule.resource === 'ak-*' && rule.effect === 'allow',
  );
  if (!skillsAllowed) warnings.push('agent-kit skills are not explicitly allowed');

  return { errors: [], warnings };
}

export async function auditProjectPermissions(root) {
  const existing = await readProjectConfig(root);
  if (!existing) {
    return {
      errors: [],
      warnings: ['no project permission profile; run init --apply-permissions opencode'],
    };
  }
  if (existing.file.endsWith('.jsonc')) {
    return {
      errors: [],
      warnings: [`${existing.file}: JSONC is not parsed by doctor; audit it manually`],
    };
  }
  try {
    return auditPermissions(JSON.parse(existing.text));
  } catch (error) {
    return { errors: [`${existing.file}: ${error.message}`], warnings: [] };
  }
}
