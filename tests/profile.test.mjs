import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import assert from 'node:assert/strict';

import {
  DOMAINS,
  defaultProfile,
  explainFor,
  loadProfile,
  saveProfile,
  setExplain,
  setExperience,
  setLanguage,
  validateProfile,
} from '../lib/profile.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const cli = path.join(root, 'bin/cli.mjs');

function workspace() {
  return mkdtempSync(path.join(tmpdir(), 'atk-profile-'));
}

test('default profile covers every domain and validates', () => {
  const profile = defaultProfile();
  assert.equal(profile.default, 'auto');
  assert.equal(profile.explain, 'auto');
  for (const domain of DOMAINS) assert.equal(profile.experience[domain], 'auto');
  assert.deepEqual(validateProfile(profile), profile);
});

test('profile persists and can be updated', async () => {
  const dir = workspace();
  try {
    const initial = await loadProfile(dir);
    assert.equal(initial.default, 'auto');
    await setExperience(dir, 'testing', 'beginner');
    await setExplain(dir, 'brief');
    await setLanguage(dir, 'pt-BR');
    const saved = await loadProfile(dir);
    assert.equal(saved.experience.testing, 'beginner');
    assert.equal(saved.explain, 'brief');
    assert.equal(saved.language, 'pt-BR');
    await assert.rejects(() => setExperience(dir, 'unknown', 'beginner'), /unknown domain/);
    await assert.rejects(() => setExplain(dir, 'verbose'), /invalid explain level/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('explanation level follows the domain and can be overridden', () => {
  const profile = defaultProfile();
  profile.experience.testing = 'beginner';
  profile.experience.api = 'intermediate';
  profile.experience.architecture = 'advanced';
  assert.equal(explainFor(profile, 'testing'), 'brief');
  assert.equal(explainFor(profile, 'testing', { conceptNew: true }), 'walkthrough');
  assert.equal(explainFor(profile, 'api'), 'brief');
  assert.equal(explainFor(profile, 'architecture'), 'concise');
  profile.explain = 'concise';
  assert.equal(explainFor(profile, 'testing'), 'concise');
});

test('the CLI shows and edits the profile', () => {
  const dir = workspace();
  try {
    const show = spawnSync(process.execPath, [cli, 'profile', '--json'], {
      cwd: dir,
      encoding: 'utf8',
    });
    assert.equal(show.status, 0);
    assert.equal(JSON.parse(show.stdout).default, 'auto');

    const set = spawnSync(process.execPath, [cli, 'profile', 'set', 'security', 'beginner'], {
      cwd: dir,
      encoding: 'utf8',
    });
    assert.equal(set.status, 0);
    const file = path.join(dir, '.aitoolkit/profile.json');
    assert.ok(existsSync(file));
    assert.equal(JSON.parse(readFileSync(file, 'utf8')).experience.security, 'beginner');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
