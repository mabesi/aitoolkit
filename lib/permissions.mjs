import { copyFile } from 'node:fs/promises';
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
    { action: 'edit', resource: '*.env', effect: 'deny' },
    { action: 'edit', resource: '*.env.*', effect: 'deny' },
    { action: 'shell', resource: '*', effect: 'ask' },
    { action: 'shell', resource: 'git status *', effect: 'allow' },
    { action: 'shell', resource: 'git diff *', effect: 'allow' },
    { action: 'shell', resource: 'git log *', effect: 'allow' },
    { action: 'shell', resource: 'git show *', effect: 'allow' },
    { action: 'shell', resource: 'ls *', effect: 'allow' },
    { action: 'shell', resource: 'pwd', effect: 'allow' },
    { action: 'shell', resource: 'cat *', effect: 'allow' },
    { action: 'shell', resource: 'git push *', effect: 'deny' },
    { action: 'shell', resource: 'git reset --hard *', effect: 'deny' },
    { action: 'shell', resource: 'git clean -f*', effect: 'deny' },
    { action: 'shell', resource: 'rm -rf /*', effect: 'deny' },
    { action: 'shell', resource: 'rm -rf ~*', effect: 'deny' },
    { action: 'shell', resource: 'rm -rf ..*', effect: 'deny' },
    { action: 'shell', resource: 'rm -rf .git*', effect: 'deny' },
    { action: 'shell', resource: 'cat *.env*', effect: 'deny' },
    { action: 'shell', resource: 'grep * .env*', effect: 'deny' },
    { action: 'shell', resource: 'cp *.env* *', effect: 'deny' },
    { action: 'skill', resource: '*', effect: 'ask' },
    { action: 'skill', resource: 'atk-*', effect: 'allow' },
  ];
}

function ruleKey(rule) {
  return `${rule.action}\u0000${rule.resource}\u0000${rule.effect}`;
}

export function mergeRules(existing = [], recommended = recommendedRules()) {
  const merged = [...existing];
  const seen = new Set(merged.map(ruleKey));
  for (const rule of recommended) {
    const key = ruleKey(rule);
    if (seen.has(key)) continue;
    merged.push(rule);
    seen.add(key);
  }
  return merged;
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

export async function applyPermissions(root, { dryRun = false, merge = false } = {}) {
  const existing = await readProjectConfig(root);
  if (existing && !merge) {
    return { status: 'conflict', file: existing.file };
  }
  let config = recommendedConfig();
  let backup = null;
  if (existing) {
    if (existing.file.endsWith('.jsonc')) {
      return { status: 'conflict', file: existing.file, reason: 'jsonc' };
    }
    let current;
    try {
      current = JSON.parse(existing.text);
    } catch (error) {
      return { status: 'conflict', file: existing.file, reason: error.message };
    }
    config = {
      ...current,
      permissions: mergeRules(Array.isArray(current.permissions) ? current.permissions : [], recommendedRules()),
    };
    if (!dryRun) {
      backup = `${existing.abs}.bak-${Date.now()}`;
      await copyFile(existing.abs, backup);
    }
  }
  if (!dryRun) {
    await writeFileSafe(root, existing?.file ?? 'opencode.json', `${JSON.stringify(config, null, 2)}\n`);
  }
  return {
    status: dryRun ? 'dry-run' : existing ? 'merged' : 'applied',
    file: existing?.file ?? 'opencode.json',
    config,
    backup,
  };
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
  const envEditGuard = rules.some(
    (rule) => rule.action === 'edit' && /\.env/.test(rule.resource) && rule.effect === 'deny',
  );
  if (!envEditGuard) warnings.push('no .env edit guard');
  const forcePushGuard = rules.some(
    (rule) => rule.action === 'shell' && /git push/.test(rule.resource) && rule.effect === 'deny',
  );
  if (!forcePushGuard) warnings.push('no force-push deny rule');
  const destructiveGuard = rules.some(
    (rule) => rule.action === 'shell' && /rm -rf (\/|~|\.\.)/.test(rule.resource) && rule.effect === 'deny',
  );
  if (!destructiveGuard) warnings.push('no rm -rf root/home deny rule');

  const externalGuard = rules.some(
    (rule) => rule.action === 'external_directory' && (rule.effect === 'deny' || rule.effect === 'ask'),
  );
  if (!externalGuard) warnings.push('external_directory is not guarded');

  const skillsAllowed = rules.some(
    (rule) => rule.action === 'skill' && rule.resource === 'atk-*' && rule.effect === 'allow',
  );
  if (!skillsAllowed) warnings.push('aitoolkit skills are not explicitly allowed');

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
