import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import assert from 'node:assert/strict';

import { detectRisks, scanSecrets } from '../templates/scripts/review-packet.mjs';

const script = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../templates/scripts/review-packet.mjs',
);

const env = {
  ...process.env,
  GIT_AUTHOR_NAME: 'Test',
  GIT_AUTHOR_EMAIL: 'test@example.com',
  GIT_COMMITTER_NAME: 'Test',
  GIT_COMMITTER_EMAIL: 'test@example.com',
};

function git(cwd, args) {
  return execFileSync('git', args, { cwd, encoding: 'utf8', env });
}

function makeRepo() {
  const repo = mkdtempSync(path.join(tmpdir(), 'atk-review-'));
  git(repo, ['init', '-q']);
  git(repo, ['config', 'user.name', 'Test']);
  git(repo, ['config', 'user.email', 'test@example.com']);
  return repo;
}

test('scanSecrets counts added secret-like lines without exposing values', () => {
  const token = `sk-${'a'.repeat(30)}`;
  const diff = ['+++ b/src/auth/login.js', `+const token = "${token}"`, '+const ok = 1'].join('\n');
  const result = scanSecrets(diff);
  assert.equal(result.count, 1);
  assert.deepEqual(result.files, ['src/auth/login.js']);
});

test('detectRisks flags auth, schema, and secret-like content', () => {
  const token = `sk-${'b'.repeat(30)}`;
  const diff = ['+++ b/db/migrations/001.sql', `+-- ${token}`].join('\n');
  const risks = detectRisks(['src/auth/login.js', 'db/migrations/001.sql'], diff);
  const names = risks.map((risk) => risk.surface);
  assert.ok(names.includes('auth'));
  assert.ok(names.includes('data/schema'));
  assert.ok(names.includes('secret-like content'));
});

test('CLI builds a packet with diff, untracked files, and risk surfaces', () => {
  const repo = makeRepo();
  try {
    writeFileSync(path.join(repo, 'README.md'), '# test\n');
    mkdirSync(path.join(repo, 'src/auth'), { recursive: true });
    writeFileSync(path.join(repo, 'src/auth/login.js'), 'export const login = () => true;\n');
    git(repo, ['add', '-A']);
    git(repo, ['commit', '-q', '-m', 'init']);

    const token = `sk-${'c'.repeat(30)}`;
    writeFileSync(
      path.join(repo, 'src/auth/login.js'),
      `export const login = () => true;\nconst token = "${token}";\n`,
    );
    writeFileSync(path.join(repo, 'notes.txt'), 'untracked content\n');

    const run = spawnSync(process.execPath, [script, '--base', 'HEAD'], {
      cwd: repo,
      encoding: 'utf8',
      env,
    });

    assert.equal(run.status, 0);
    assert.match(run.stdout, /# Review packet/);
    assert.match(run.stdout, /auth/);
    assert.match(run.stdout, /secret-like content/);
    assert.match(run.stdout, /## Diff/);
    assert.match(run.stdout, /notes\.txt/);
    assert.match(run.stdout, /untracked content/);
    assert.ok(!run.stdout.includes(token), 'secret value must not be printed');
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }
});

test('--risk-only omits diff and untracked content', () => {
  const repo = makeRepo();
  try {
    writeFileSync(path.join(repo, 'login.js'), 'export const login = 1;\n');
    git(repo, ['add', '-A']);
    git(repo, ['commit', '-q', '-m', 'init']);
    writeFileSync(path.join(repo, 'login.js'), 'export const login = 2;\n');
    writeFileSync(path.join(repo, 'notes.txt'), 'untracked content\n');

    const run = spawnSync(process.execPath, [script, '--base', 'HEAD', '--risk-only'], {
      cwd: repo,
      encoding: 'utf8',
      env,
    });
    assert.equal(run.status, 0);
    assert.match(run.stdout, /## Risk surfaces/);
    assert.doesNotMatch(run.stdout, /## Diff/);
    assert.doesNotMatch(run.stdout, /untracked content/);
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }
});

test('--fail-on-risk returns 1 when a risk surface is present', () => {
  const repo = makeRepo();
  try {
    writeFileSync(path.join(repo, 'auth.js'), 'export const login = 1;\n');
    git(repo, ['add', '-A']);
    git(repo, ['commit', '-q', '-m', 'init']);
    writeFileSync(path.join(repo, 'auth.js'), 'export const login = 2;\n');

    const run = spawnSync(process.execPath, [script, '--base', 'HEAD', '--risk-only', '--fail-on-risk'], {
      cwd: repo,
      encoding: 'utf8',
      env,
    });
    assert.equal(run.status, 1);
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }
});
