import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import assert from 'node:assert/strict';

import { LIMITS, validateSkill } from '../lib/validator.mjs';

const skillsDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../templates/skills',
);

const entries = readdirSync(skillsDir, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();

test('the core skill set is present', () => {
  for (const id of ['ak-task', 'ak-implement', 'ak-debug', 'ak-verify', 'ak-review', 'ak-secure', 'ak-design']) {
    assert.ok(entries.includes(id), `missing ${id}`);
  }
});

test('every shipped skill is portable and within the soft budget', () => {
  for (const id of entries) {
    assert.match(id, /^ak-[a-z0-9-]+$/, `invalid id ${id}`);
    const text = readFileSync(path.join(skillsDir, id, 'SKILL.md'), 'utf8');
    const result = validateSkill(id, text);
    assert.deepEqual(result.errors, [], `${id}: ${result.errors.join('; ')}`);
    assert.deepEqual(result.warnings, [], `${id}: ${result.warnings.join('; ')}`);
    assert.ok(
      result.tokens <= LIMITS.skillSoftTokens,
      `${id}: ${result.tokens} tokens exceeds ${LIMITS.skillSoftTokens}`,
    );
  }
});

test('ak-design requires a minimal brief on every path', () => {
  const text = readFileSync(path.join(skillsDir, 'ak-design', 'SKILL.md'), 'utf8');
  assert.match(text, /Minimal brief \(always\)/);
  assert.match(text, /Ask before layout/);
  assert.match(text, /never skip it/);
  assert.match(text, /Commercial may show/);
  assert.match(text, /direct utility opens on the\s+tool/);
  assert.doesNotMatch(text, /skip product discovery/i);
});

test('every skill description names a trigger', () => {
  for (const id of entries) {
    const text = readFileSync(path.join(skillsDir, id, 'SKILL.md'), 'utf8');
    const description = /^description:\s*"?(.+?)"?$/m.exec(text)?.[1] ?? '';
    assert.match(description, /Use\s+(when|after|before|for|at|during|in)\b/i, `${id}: description lacks a trigger`);
  }
});
