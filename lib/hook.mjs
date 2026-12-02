import { chmod, copyFile, mkdir, readFile, unlink, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import path from 'node:path';

export const HOOK_MARKER = '# managed by aitoolkit verify';
const CONFIG_PATH = '.aitoolkit/verify.json';

export function hookScript() {
  return [
    '#!/bin/sh',
    HOOK_MARKER,
    'if [ ! -f .aitoolkit/scripts/verify.mjs ]; then',
    '  echo "aitoolkit: .aitoolkit/scripts/verify.mjs is missing" >&2',
    '  exit 1',
    'fi',
    'node .aitoolkit/scripts/verify.mjs',
    '',
  ].join('\n');
}

function gitDir(root) {
  const run = spawnSync('git', ['rev-parse', '--git-dir'], {
    cwd: root,
    encoding: 'utf8',
  });
  if (run.status !== 0) throw new Error('not a git repository');
  return path.resolve(root, run.stdout.trim());
}

export function hookPath(root) {
  return path.join(gitDir(root), 'hooks', 'pre-commit');
}

export function isManagedHook(text) {
  return String(text ?? '').includes(HOOK_MARKER);
}

export async function installHook(root, { force = false } = {}) {
  if (!existsSync(path.join(root, CONFIG_PATH))) {
    throw new Error(`create ${CONFIG_PATH} before installing the hook`);
  }
  const target = hookPath(root);
  await mkdir(path.dirname(target), { recursive: true });
  let backup = null;
  if (existsSync(target)) {
    const current = await readFile(target, 'utf8');
    if (!isManagedHook(current)) {
      if (!force) {
        throw new Error('pre-commit exists and is not managed by aitoolkit; use --force');
      }
      backup = `${target}.aitoolkit.bak-${Date.now()}`;
      await copyFile(target, backup);
    }
  }
  await writeFile(target, hookScript(), 'utf8');
  await chmod(target, 0o755);
  return { path: target, backup };
}

export async function removeHook(root) {
  const target = hookPath(root);
  if (!existsSync(target)) {
    return { path: target, removed: false, reason: 'missing' };
  }
  const current = await readFile(target, 'utf8');
  if (!isManagedHook(current)) {
    throw new Error('pre-commit is not managed by aitoolkit; leaving it in place');
  }
  await unlink(target);
  return { path: target, removed: true };
}

export async function hookStatus(root) {
  const target = hookPath(root);
  if (!existsSync(target)) return { path: target, installed: false };
  const current = await readFile(target, 'utf8');
  return { path: target, installed: isManagedHook(current), managed: isManagedHook(current) };
}
