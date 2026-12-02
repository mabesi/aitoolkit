import { lstat, mkdir, readFile, realpath, rmdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';

export function resolveInside(root, relative) {
  if (typeof relative !== 'string' || relative.length === 0) {
    throw new Error('empty path');
  }
  if (path.isAbsolute(relative)) {
    throw new Error(`absolute path refused: ${relative}`);
  }
  const abs = path.resolve(root, relative);
  const prefix = `${path.resolve(root)}${path.sep}`;
  if (abs !== path.resolve(root) && !abs.startsWith(prefix)) {
    throw new Error(`path escapes project root: ${relative}`);
  }
  return abs;
}

/**
 * Refuses a path whose existing components include a symlink that leaves the
 * project root. `resolveInside` is lexical; this is the filesystem check.
 */
export async function assertRealInside(root, abs, rootReal, { followLast = true } = {}) {
  const rootAbs = path.resolve(root);
  const realRoot = rootReal ?? (await realpath(rootAbs));
  const target = path.resolve(abs);
  const rel = path.relative(rootAbs, target);
  if (rel === '') return;
  if (rel.startsWith('..') || path.isAbsolute(rel)) {
    throw new Error(`path escapes project root: ${rel}`);
  }
  const parts = rel.split(path.sep);
  let current = rootAbs;
  for (const [index, part] of parts.entries()) {
    current = path.join(current, part);
    let stat;
    try {
      stat = await lstat(current);
    } catch (error) {
      if (error.code === 'ENOENT') return;
      throw error;
    }
    if (!stat.isSymbolicLink()) continue;
    if (!followLast && index === parts.length - 1) return;
    let real;
    try {
      real = await realpath(current);
    } catch {
      throw new Error(`refusing dangling symlink: ${path.relative(rootAbs, current)}`);
    }
    if (real !== realRoot && !real.startsWith(`${realRoot}${path.sep}`)) {
      throw new Error(`refusing symlink outside project root: ${path.relative(rootAbs, current)}`);
    }
    current = real;
  }
}

export async function pathExists(abs) {
  try {
    await lstat(abs);
    return true;
  } catch {
    return false;
  }
}

export async function readText(abs) {
  try {
    return await readFile(abs, 'utf8');
  } catch {
    return null;
  }
}

export async function backupFile(root, abs, backupRoot) {
  const rel = path.relative(root, abs);
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const dest = path.join(backupRoot, stamp, rel);
  await assertRealInside(root, dest);
  await mkdir(path.dirname(dest), { recursive: true });
  await writeFile(dest, await readFile(abs));
  return dest;
}

export async function writeFileSafe(root, relative, content, { backupRoot } = {}) {
  const abs = resolveInside(root, relative);
  await assertRealInside(root, abs);
  await mkdir(path.dirname(abs), { recursive: true });
  if (backupRoot && (await pathExists(abs))) {
    await backupFile(root, abs, backupRoot);
  }
  await writeFile(abs, content, 'utf8');
  return abs;
}

/**
 * Removes a file or symlink. Never follows a symlink and never removes a
 * non-empty directory.
 */
export async function removeEntry(abs) {
  let stat;
  try {
    stat = await lstat(abs);
  } catch {
    return { removed: false, reason: 'missing' };
  }
  if (stat.isSymbolicLink() || stat.isFile()) {
    await unlink(abs);
    return { removed: true, kind: stat.isSymbolicLink() ? 'symlink' : 'file' };
  }
  if (!stat.isDirectory()) return { removed: false, reason: 'unsupported' };
  await rmdir(abs);
  return { removed: true, kind: 'directory' };
}

export async function pruneEmptyParents(root, abs, stopAt = root) {
  let current = path.dirname(abs);
  const stop = path.resolve(stopAt);
  while (current.startsWith(stop) && current !== stop) {
    try {
      await rmdir(current);
    } catch {
      break;
    }
    current = path.dirname(current);
  }
}

export async function readLinkTarget(abs) {
  const { readlink } = await import('node:fs/promises');
  try {
    return await readlink(abs);
  } catch {
    return null;
  }
}
