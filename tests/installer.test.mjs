import {
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  readlinkSync,
  rmSync,
  symlinkSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import assert from 'node:assert/strict';

import { stripBlock, upsertBlock } from '../lib/installer.mjs';
import { resolveInside, writeFileSafe } from '../lib/fs-safe.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const bin = path.join(root, 'bin/cli.mjs');
const BLOCK_START = '<!-- aitoolkit:start -->';

function run(cwd, args) {
  return spawnSync(process.execPath, [bin, ...args], { cwd, encoding: 'utf8' });
}

function makeProject() {
  const dir = mkdtempSync(path.join(tmpdir(), 'atk-install-'));
  writeFileSync(path.join(dir, 'AGENTS.md'), '# Project\n\nKeep me.\n');
  return dir;
}

function read(dir, rel) {
  return readFileSync(path.join(dir, rel), 'utf8');
}

test('upsertBlock is idempotent and preserves surrounding content', () => {
  const first = upsertBlock('# Project\n', '<!-- aitoolkit:start -->\nX\n<!-- aitoolkit:end -->');
  const second = upsertBlock(first, '<!-- aitoolkit:start -->\nY\n<!-- aitoolkit:end -->');
  assert.match(second, /# Project/);
  assert.match(second, /\nY\n/);
  assert.equal(second.split(BLOCK_START).length - 1, 1);
});

test('stripBlock removes only the managed block', () => {
  const text = '# Project\n\n<!-- aitoolkit:start -->\nX\n<!-- aitoolkit:end -->\n\nTail\n';
  assert.equal(stripBlock(text), '# Project\n\nTail');
});

test('init refuses symlinks that escape the project root', () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'atk-symlink-'));
  const outside = mkdtempSync(path.join(tmpdir(), 'atk-outside-'));
  try {
    symlinkSync(outside, path.join(dir, '.aitoolkit'));
    const result = run(dir, ['init']);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /symlink/);
    assert.equal(readdirSync(outside).length, 0);
  } finally {
    rmSync(dir, { recursive: true, force: true });
    rmSync(outside, { recursive: true, force: true });
  }

  const dir2 = mkdtempSync(path.join(tmpdir(), 'atk-symlink-'));
  const outside2 = mkdtempSync(path.join(tmpdir(), 'atk-outside-'));
  try {
    symlinkSync(outside2, path.join(dir2, '.agents'));
    const result = run(dir2, ['init']);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /symlink/);
    assert.equal(readdirSync(outside2).length, 0);
    assert.equal(existsSync(path.join(dir2, '.aitoolkit')), false);
  } finally {
    rmSync(dir2, { recursive: true, force: true });
    rmSync(outside2, { recursive: true, force: true });
  }

  const dir3 = mkdtempSync(path.join(tmpdir(), 'atk-symlink-'));
  const outsideDir = mkdtempSync(path.join(tmpdir(), 'atk-outside-'));
  const outsideFile = path.join(outsideDir, 'AGENTS.md');
  try {
    writeFileSync(outsideFile, 'outside rules\n');
    symlinkSync(outsideFile, path.join(dir3, 'AGENTS.md'));
    const result = run(dir3, ['init']);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /symlink/);
    assert.equal(readFileSync(outsideFile, 'utf8'), 'outside rules\n');
  } finally {
    rmSync(dir3, { recursive: true, force: true });
    rmSync(outsideDir, { recursive: true, force: true });
  }
});

test('writeFileSafe refuses a backup directory that escapes the project', async () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'atk-backup-'));
  const outside = mkdtempSync(path.join(tmpdir(), 'atk-outside-'));
  try {
    mkdirSync(path.join(dir, '.aitoolkit'), { recursive: true });
    writeFileSync(path.join(dir, '.aitoolkit/router.md'), 'router\n');
    symlinkSync(outside, path.join(dir, '.aitoolkit/backups'));
    await assert.rejects(
      writeFileSafe(dir, '.aitoolkit/router.md', 'next\n', {
        backupRoot: path.join(dir, '.aitoolkit/backups'),
      }),
      /symlink/,
    );
    assert.equal(readdirSync(outside).length, 0);
  } finally {
    rmSync(dir, { recursive: true, force: true });
    rmSync(outside, { recursive: true, force: true });
  }
});

test('uninstall refuses manifest paths outside the project', () => {
  const dir = makeProject();
  const outside = path.join(path.dirname(dir), `escape-${path.basename(dir)}.txt`);
  try {
    assert.equal(run(dir, ['init']).status, 0);
    writeFileSync(outside, 'keep me\n');
    const manifestPath = path.join(dir, '.aitoolkit/manifest.json');
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
    manifest.files[0].path = `../${path.basename(outside)}`;
    writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
    const result = run(dir, ['uninstall', '--force']);
    assert.notEqual(result.status, 0);
    assert.equal(readFileSync(outside, 'utf8'), 'keep me\n');
  } finally {
    rmSync(dir, { recursive: true, force: true });
    rmSync(outside, { force: true });
  }
});

test('resolveInside refuses paths that escape the project root', () => {
  assert.throws(() => resolveInside('/tmp/project', '../secret'), /escapes project root/);
  assert.throws(() => resolveInside('/tmp/project', '/etc/passwd'), /absolute path refused/);
});

test('init installs core files, a skill, an instruction block, and a manifest', () => {
  const dir = makeProject();
  try {
    const result = run(dir, ['init', '--target', 'opencode']);
    assert.equal(result.status, 0, result.stderr);
    for (const rel of [
      '.aitoolkit/router.md',
      '.aitoolkit/state/STATE.md',
      '.aitoolkit/memory/PROJECT.md',
      '.aitoolkit/memory/decisions/ADR.template.md',
      '.aitoolkit/profile.json',
      '.aitoolkit/scripts/shrink-output.mjs',
      '.aitoolkit/scripts/review-packet.mjs',
      '.aitoolkit/scripts/verify.mjs',
      '.aitoolkit/scripts/ui-audit.mjs',
      '.aitoolkit/scripts/graph-client.mjs',
      '.agents/skills/atk-plan/SKILL.md',
      '.aitoolkit/manifest.json',
    ]) {
      assert.ok(existsSync(path.join(dir, rel)), `missing ${rel}`);
    }
    const manifest = JSON.parse(read(dir, '.aitoolkit/manifest.json'));
    assert.equal(manifest.targets[0], 'opencode');
    assert.equal(manifest.blocks.length, 1);
    assert.ok(manifest.files.length >= 7);
    const agents = read(dir, 'AGENTS.md');
    assert.match(agents, /# Project/);
    assert.equal(agents.split(BLOCK_START).length - 1, 1);
    assert.ok(!existsSync(path.join(dir, 'CLAUDE.md')));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('codex and cursor targets write AGENTS.md and the canonical skills', () => {
  for (const target of ['codex', 'cursor']) {
    const dir = makeProject();
    try {
      const result = run(dir, ['init', '--target', target]);
      assert.equal(result.status, 0, result.stderr);
      assert.ok(existsSync(path.join(dir, 'AGENTS.md')));
      assert.match(read(dir, 'AGENTS.md'), /aitoolkit:start/);
      assert.ok(existsSync(path.join(dir, '.agents/skills/atk-plan/SKILL.md')));
      assert.equal(existsSync(path.join(dir, 'CLAUDE.md')), false);
      const doctor = run(dir, ['doctor']);
      assert.equal(doctor.status, 0, doctor.stdout);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }
});

test('init --target all creates the Claude Code symlink shim and block', () => {
  const dir = makeProject();
  try {
    const result = run(dir, ['init', '--target', 'all']);
    assert.equal(result.status, 0, result.stderr);
    const link = path.join(dir, '.claude/skills/atk-plan');
    assert.ok(lstatSync(link).isSymbolicLink());
    assert.equal(readlinkSync(link), '../../.agents/skills/atk-plan');
    assert.match(read(dir, 'CLAUDE.md'), /aitoolkit:start/);
    const agents = read(dir, 'AGENTS.md');
    assert.equal((agents.match(/<!-- aitoolkit:start -->/g) ?? []).length, 1);
    const manifest = JSON.parse(read(dir, '.aitoolkit/manifest.json'));
    assert.deepEqual(manifest.targets.sort(), ['claude', 'codex', 'cursor', 'opencode']);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('a second init is a no-op', () => {
  const dir = makeProject();
  try {
    assert.equal(run(dir, ['init']).status, 0);
    const before = read(dir, 'AGENTS.md');
    const second = run(dir, ['init']);
    assert.equal(second.status, 0);
    assert.match(second.stdout, /already installed/);
    assert.equal(read(dir, 'AGENTS.md'), before);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('init --dry-run writes nothing', () => {
  const dir = makeProject();
  try {
    const before = read(dir, 'AGENTS.md');
    const result = run(dir, ['init', '--dry-run']);
    assert.equal(result.status, 0, result.stderr);
    assert.ok(!existsSync(path.join(dir, '.aitoolkit')));
    assert.equal(read(dir, 'AGENTS.md'), before);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('doctor ignores preserved user files', () => {
  const dir = makeProject();
  try {
    assert.equal(run(dir, ['init', '--target', 'opencode']).status, 0);
    writeFileSync(path.join(dir, '.aitoolkit/profile.json'), '{"default":"auto"}\n');
    const doctor = run(dir, ['doctor']);
    assert.equal(doctor.status, 0, doctor.stdout);
    assert.doesNotMatch(doctor.stdout, /modified: \.aitoolkit\/profile\.json/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('doctor passes on a clean install and fails on a missing file', () => {
  const dir = makeProject();
  try {
    assert.equal(run(dir, ['init']).status, 0);
    const clean = run(dir, ['doctor']);
    assert.equal(clean.status, 0, clean.stdout);
    assert.match(clean.stdout, /errors: 0/);

    unlinkSync(path.join(dir, '.aitoolkit/router.md'));
    const broken = run(dir, ['doctor']);
    assert.equal(broken.status, 3);
    assert.match(broken.stdout, /missing: .aitoolkit\/router\.md/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('uninstall preserves modified files and state, and removes the block', () => {
  const dir = makeProject();
  try {
    assert.equal(run(dir, ['init']).status, 0);
    writeFileSync(path.join(dir, '.aitoolkit/router.md'), '# changed by user\n');
    const result = run(dir, ['uninstall']);
    assert.equal(result.status, 0, result.stderr);
    assert.ok(existsSync(path.join(dir, '.aitoolkit/router.md')));
    assert.ok(existsSync(path.join(dir, '.aitoolkit/state/STATE.md')));
    assert.ok(!existsSync(path.join(dir, '.aitoolkit/scripts/shrink-output.mjs')));
    assert.ok(!existsSync(path.join(dir, '.aitoolkit/manifest.json')));
    assert.ok(!read(dir, 'AGENTS.md').includes(BLOCK_START));
    assert.match(read(dir, 'AGENTS.md'), /# Project/);
    assert.match(result.stdout, /modified/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('uninstall --purge-state --force removes state and modified files', () => {
  const dir = makeProject();
  try {
    assert.equal(run(dir, ['init']).status, 0);
    writeFileSync(path.join(dir, '.aitoolkit/router.md'), '# changed by user\n');
    const result = run(dir, ['uninstall', '--purge-state', '--force']);
    assert.equal(result.status, 0, result.stderr);
    assert.ok(!existsSync(path.join(dir, '.aitoolkit/state')));
    assert.ok(!existsSync(path.join(dir, '.aitoolkit/router.md')));
    assert.ok(!existsSync(path.join(dir, '.agents/skills/atk-plan')));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('update preserves a modified router and is a no-op when clean', () => {
  const dir = makeProject();
  try {
    assert.equal(run(dir, ['init']).status, 0);
    const clean = run(dir, ['update']);
    assert.equal(clean.status, 0, clean.stderr);
    assert.match(clean.stdout, /Updated: 0/);

    writeFileSync(path.join(dir, '.aitoolkit/router.md'), '# changed by user\n');
    const modified = run(dir, ['update']);
    assert.equal(modified.status, 0, modified.stderr);
    assert.match(modified.stdout, /modified/);
    assert.equal(read(dir, '.aitoolkit/router.md'), '# changed by user\n');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
