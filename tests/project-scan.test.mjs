import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';

import {
  PROJECT_DOC_PATH,
  VERIFY_CONFIG_PATH,
  PROJECT_MARKER,
  PROJECT_PROFILE_PATH,
  renderProjectProfile,
  scanProject,
  writeProjectProfile,
} from '../lib/project-scan.mjs';

function workspace() {
  return mkdtempSync(path.join(tmpdir(), 'atk-scan-'));
}

test('scan detects stack, commands, and paths', async () => {
  const dir = workspace();
  try {
    writeFileSync(
      path.join(dir, 'package.json'),
      JSON.stringify({
        scripts: { test: 'node --test', build: 'tsc', lint: 'eslint .' },
        dependencies: { next: '1.0.0' },
      }),
    );
    writeFileSync(path.join(dir, 'tsconfig.json'), '{}');
    mkdirSync(path.join(dir, 'src'));
    mkdirSync(path.join(dir, 'test'));
    writeFileSync(path.join(dir, 'openapi.json'), '{}');
    const project = await scanProject(dir);
    assert.equal(project.packageManager, 'npm');
    assert.equal(project.language, 'typescript');
    assert.equal(project.framework, 'next');
    assert.equal(project.commands.test, 'npm test');
    assert.equal(project.commands.build, 'npm run build');
    assert.equal(project.commands.typecheck, 'npx tsc --noEmit');
    assert.deepEqual(project.paths.source, ['src']);
    assert.deepEqual(project.paths.tests, ['test']);
    assert.deepEqual(project.paths.apiSpecs, ['openapi.json']);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('scan handles a repository without package.json', async () => {
  const dir = workspace();
  try {
    const project = await scanProject(dir);
    assert.equal(project.language, 'unknown');
    assert.deepEqual(project.commands, {});
    assert.equal(project.framework, null);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('writeProjectProfile writes JSON and a short markdown contract', async () => {
  const dir = workspace();
  try {
    writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ scripts: { test: 'node --test' } }));
    const project = await scanProject(dir);
    const result = await writeProjectProfile(dir, project);
    assert.equal(result.docSkipped, false);
    assert.ok(existsSync(path.join(dir, PROJECT_PROFILE_PATH)));
    assert.equal(result.verifyCreated, true);
    const verify = JSON.parse(readFileSync(path.join(dir, VERIFY_CONFIG_PATH), 'utf8'));
    assert.equal(verify.checks.test.level, 1);
    assert.equal(verify.hookLevel, 'auto');
    const doc = readFileSync(path.join(dir, PROJECT_DOC_PATH), 'utf8');
    assert.match(doc, new RegExp(PROJECT_MARKER));
    assert.match(doc, /## Commands/);
    assert.match(renderProjectProfile(project), /Non-inferable rules/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('writeProjectProfile preserves a hand-written PROJECT.md', async () => {
  const dir = workspace();
  try {
    mkdirSync(path.join(dir, '.aitoolkit'), { recursive: true });
    writeFileSync(path.join(dir, PROJECT_DOC_PATH), '# Team notes\n\nDo not overwrite.\n');
    const project = await scanProject(dir);
    const result = await writeProjectProfile(dir, project);
    assert.equal(result.docSkipped, true);
    assert.match(readFileSync(path.join(dir, PROJECT_DOC_PATH), 'utf8'), /Do not overwrite/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
