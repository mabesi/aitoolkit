import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import assert from 'node:assert/strict';

import {
  applyPermissions,
  auditPermissions,
  recommendedRules,
} from '../lib/permissions.mjs';

const bin = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../bin/cli.mjs',
);

function run(cwd, args) {
  return spawnSync(process.execPath, [bin, ...args], { cwd, encoding: 'utf8' });
}

function project() {
  const dir = mkdtempSync(path.join(tmpdir(), 'ak-perm-'));
  writeFileSync(path.join(dir, 'AGENTS.md'), '# Project\n');
  return dir;
}

test('the recommended profile covers the core surfaces', () => {
  const rules = recommendedRules();
  assert.ok(rules.some((r) => r.action === 'shell' && r.resource === '*' && r.effect === 'ask'));
  assert.ok(rules.some((r) => r.action === 'shell' && r.resource === 'git push *' && r.effect === 'deny'));
  assert.ok(rules.some((r) => r.action === 'read' && r.resource === '*.env' && r.effect === 'deny'));
  assert.ok(rules.some((r) => r.action === 'skill' && r.resource === 'ak-*' && r.effect === 'allow'));
  assert.deepEqual(auditPermissions({ permissions: rules }).warnings, []);
});

test('audit warns about a broad shell allow', () => {
  const result = auditPermissions({ permissions: [{ action: 'shell', resource: '*', effect: 'allow' }] });
  assert.ok(result.warnings.some((warning) => warning.includes('broad shell')));
});

test('applyPermissions writes only when no config exists', async () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'ak-perm-unit-'));
  try {
    const first = await applyPermissions(dir);
    assert.equal(first.status, 'applied');
    const config = JSON.parse(readFileSync(path.join(dir, 'opencode.json'), 'utf8'));
    assert.ok(Array.isArray(config.permissions));
    assert.ok(config.permissions.length >= 8);

    const second = await applyPermissions(dir);
    assert.equal(second.status, 'conflict');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('CLI init --apply-permissions writes the profile and doctor accepts it', () => {
  const dir = project();
  try {
    const init = run(dir, ['init', '--target', 'opencode', '--apply-permissions']);
    assert.equal(init.status, 0, init.stderr);
    assert.match(init.stdout, /Permissions: wrote opencode\.json/);
    assert.ok(existsSync(path.join(dir, 'opencode.json')));

    const doctor = run(dir, ['doctor']);
    assert.equal(doctor.status, 0, doctor.stdout);
    assert.match(doctor.stdout, /warnings: 0/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('CLI refuses to overwrite an existing permission config', () => {
  const dir = project();
  try {
    const existing = '{"permissions":[]}\n';
    writeFileSync(path.join(dir, 'opencode.json'), existing);
    const result = run(dir, ['init', '--apply-permissions']);
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /Permissions: skipped/);
    assert.equal(readFileSync(path.join(dir, 'opencode.json'), 'utf8'), existing);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('doctor warns when no project permission profile exists', () => {
  const dir = project();
  try {
    assert.equal(run(dir, ['init']).status, 0);
    const result = run(dir, ['doctor']);
    assert.equal(result.status, 0);
    assert.match(result.stdout, /no project permission profile/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
