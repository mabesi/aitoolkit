import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';

import { auditContext } from '../scripts/audit-context.mjs';

function write(file, content) {
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, content);
}

test('auditContext detects redundant skill bodies and project footprint', async () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'atk-audit-'));
  try {
    const skills = path.join(dir, 'skills');
    const skill = path.join(skills, 'demo', 'SKILL.md');
    write(skill, '---\nname: demo\ndescription: A demo skill.\n---\n\nBody.\n');
    const notes = path.join(dir, 'notes.md');
    write(notes, '# Notes\n\nAlways-on notes.\n');
    const config = path.join(dir, 'opencode.json');
    write(
      config,
      JSON.stringify({ instructions: [skill, notes], skills: { paths: [skills] } }),
    );

    const project = path.join(dir, 'project');
    write(path.join(project, 'AGENTS.md'), '# Project\n');
    write(path.join(project, '.aitoolkit/router.md'), '# Router\n\nRules.\n');
    write(
      path.join(project, '.agents/skills/atk-test/SKILL.md'),
      '---\nname: atk-test\ndescription: Test skill.\n---\n\nBody.\n',
    );

    const report = await auditContext({ configPath: config, projectRoot: project });
    assert.ok(report.hostTokens > 0);
    assert.equal(report.redundant.length, 1);
    assert.equal(report.redundant[0].kind, 'skill-body');
    assert.ok(report.redundantTokens > 0);
    assert.equal(report.hostSkills.length, 1);
    assert.equal(report.hostSkills[0].id, 'demo');
    assert.ok(report.hostSkillMetaTokens > 0);
    assert.equal(report.projectSkills.length, 1);
    assert.equal(report.projectSkills[0].id, 'atk-test');
    assert.ok(report.projectRouterTokens > 0);
    assert.ok(report.projectMetaTokens > 0);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
