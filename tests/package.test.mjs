import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import assert from 'node:assert/strict';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'));

test('package metadata is ready for release with an explicit allowlist', () => {
  assert.equal(pkg.private, undefined, 'the release commit removes private');
  assert.match(pkg.version, /^\d+\.\d+\.\d+$/);
  assert.ok(Array.isArray(pkg.files) && pkg.files.length > 0);
  assert.ok(pkg.files.includes('bin/'));
  assert.ok(pkg.files.includes('lib/'));
  assert.ok(pkg.files.includes('templates/'));
  assert.equal(pkg.dependencies, undefined);
  assert.equal(pkg.devDependencies, undefined);
});

test('the CLI runs when invoked through a symlink', () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'atk-bin-'));
  const link = path.join(dir, 'aitoolkit');
  try {
    symlinkSync(path.join(root, 'bin/cli.mjs'), link);
    const result = spawnSync(process.execPath, [link, '--version'], { encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stdout.trim(), pkg.version);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('the packed tarball contains only package files', () => {
  const raw = execFileSync('npm', ['pack', '--dry-run', '--json'], {
    cwd: root,
    encoding: 'utf8',
  });
  const data = JSON.parse(raw);
  const entry = data[pkg.name] ?? Object.values(data)[0];
  const paths = entry.files.map((file) => file.path);

  for (const forbidden of ['docs/', 'project/', 'tests/', 'evals/', 'specs/', 'examples/', 'graphify-out/']) {
    assert.ok(
      paths.every((file) => !file.startsWith(forbidden)),
      `tarball must not include ${forbidden}`,
    );
  }

  assert.ok(paths.includes('bin/cli.mjs'));
  assert.ok(paths.includes('templates/core/router.md'));
  assert.ok(paths.includes('templates/scripts/verify.mjs'));
  assert.ok(paths.includes('templates/scripts/ui-audit.mjs'));
  assert.ok(paths.includes('templates/scripts/graph-client.mjs'));
  assert.ok(paths.includes('templates/core/profile.json'));
  assert.ok(paths.includes('templates/opencode/policy-plugin.js'));
  assert.ok(paths.includes('templates/skills/atk-design/SKILL.md'));
  assert.ok(paths.includes('templates/skills/atk-design/references/design-contract.md'));
  assert.ok(paths.includes('templates/skills/atk-design/references/app-models.md'));
  assert.ok(paths.includes('templates/skills/atk-design/references/visual-directions.md'));
  assert.ok(paths.includes('templates/skills/atk-api/references/api-contract.md'));
  assert.ok(paths.includes('templates/skills/atk-deliver/references/doc-patterns.md'));
  assert.ok(paths.includes('templates/skills/atk-data/references/data-migrations.md'));

  const skillFiles = paths.filter((file) => file.endsWith('/SKILL.md'));
  assert.ok(skillFiles.length > 0, 'expected at least one shipped skill');
  for (const file of skillFiles) {
    assert.match(
      file,
      /^templates\/skills\/atk-[a-z0-9-]+\/SKILL\.md$/,
      `unexpected skill in tarball: ${file}`,
    );
  }
  for (const file of paths.filter((item) => item.startsWith('templates/skills/'))) {
    assert.match(
      file,
      /^templates\/skills\/atk-[a-z0-9-]+\//,
      `unexpected skill file in tarball: ${file}`,
    );
  }

  assert.ok(paths.includes('LICENSE'));
  assert.ok(paths.includes('THIRD-PARTY-NOTICES.md'));
});
