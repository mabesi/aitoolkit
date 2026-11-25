import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';

export const MANIFEST_SCHEMA = 1;

export function hashBuffer(buffer) {
  return createHash('sha256').update(buffer).digest('hex');
}

export function hashText(text) {
  return hashBuffer(Buffer.from(text, 'utf8'));
}

export async function hashFile(file) {
  return hashBuffer(await readFile(file));
}

export function createManifest({ version, targets, files = [], blocks = [] }) {
  const now = new Date().toISOString();
  return {
    schema: MANIFEST_SCHEMA,
    version,
    targets,
    createdAt: now,
    updatedAt: now,
    files: [...files].sort((a, b) => a.path.localeCompare(b.path)),
    blocks: [...blocks].sort((a, b) => a.path.localeCompare(b.path)),
  };
}

export async function readManifest(file) {
  const raw = await readFile(file, 'utf8');
  const data = JSON.parse(raw);
  if (data.schema !== MANIFEST_SCHEMA) {
    throw new Error(`unsupported manifest schema: ${data.schema}`);
  }
  if (!Array.isArray(data.files) || !Array.isArray(data.blocks)) {
    throw new Error('malformed manifest');
  }
  return data;
}

export async function writeManifest(file, manifest) {
  const next = { ...manifest, updatedAt: new Date().toISOString() };
  await writeFile(file, `${JSON.stringify(next, null, 2)}\n`, 'utf8');
  return next;
}
