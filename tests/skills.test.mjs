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
  for (const id of ['ks-plan', 'ks-build', 'ks-review', 'ks-secure', 'ks-design', 'ks-api', 'ks-data', 'ks-deliver']) {
    assert.ok(entries.includes(id), `missing ${id}`);
  }
});

test('every shipped skill is portable and within the soft budget', () => {
  for (const id of entries) {
    assert.match(id, /^ks-[a-z0-9-]+$/, `invalid id ${id}`);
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

test('router keeps the cheap Direct path and review scope', () => {
  const router = readFileSync(
    path.resolve(path.dirname(skillsDir), 'core/router.md'),
    'utf8',
  );
  assert.match(router, /No `ks-plan`[\s\S]*no `ks-review`/);
  assert.match(router, /2 files, 8 tool calls/);
  assert.match(router, /review the diff/);
  assert.match(router, /skip `ks-plan`; state assumptions and proceed/);
  assert.match(router, /Planned-light[\s\S]*one regression test/);
  assert.match(router, /Skills \(opt-in\)/);
  assert.match(router, /Load a skill only when it changes the outcome/);
  assert.match(router, /missing identity denies/);
  assert.match(router, /profile\.json/);
  assert.match(router, /1–3 skills/);
  assert.match(router, /allowlist/);
  assert.match(router, /idempotent retries/);
});

test('api and delivery skills codify their boundaries', () => {
  const api = readFileSync(path.join(skillsDir, 'ks-api', 'SKILL.md'), 'utf8');
  const deliver = readFileSync(path.join(skillsDir, 'ks-deliver', 'SKILL.md'), 'utf8');
  assert.match(api, /OpenAPI 3\.1/);
  assert.match(api, /RFC 9457/);
  assert.match(api, /consumed/);
  assert.match(api, /references\/api-contract\.md/);
  assert.match(deliver, /Diátaxis/);
  assert.match(deliver, /project's language/);
  assert.match(deliver, /references\/doc-patterns\.md/);
  assert.match(deliver, /## Delivery/);
});

test('data skill codifies its boundaries', () => {
  const data = readFileSync(path.join(skillsDir, 'ks-data', 'SKILL.md'), 'utf8');
  assert.match(data, /EXPLAIN/);
  assert.match(data, /expand-contract/i);
  assert.match(data, /references\/data-migrations\.md/);
});

test('build skill covers implementation and debugging', () => {
  const build = readFileSync(path.join(skillsDir, 'ks-build', 'SKILL.md'), 'utf8');
  assert.match(build, /## Debugging/);
  assert.match(build, /root cause/);
  assert.match(build, /regression test/);
  assert.match(build, /smallest change/);
});

test('review skill requires evidence per criterion', () => {
  const review = readFileSync(path.join(skillsDir, 'ks-review', 'SKILL.md'), 'utf8');
  assert.match(review, /## Evidence/);
  assert.match(review, /PASS.*FAIL.*UNVERIFIED/s);
  assert.match(review, /verify\.mjs/);
});

test('ks-design requires a minimal brief on every path', () => {
  const text = readFileSync(path.join(skillsDir, 'ks-design', 'SKILL.md'), 'utf8');
  const screens = readFileSync(
    path.join(skillsDir, 'ks-design', 'references', 'first-screen.md'),
    'utf8',
  );
  assert.match(text, /Minimal brief \(always\)/);
  assert.match(text, /Ask before layout/);
  assert.match(text, /never skip it/);
  assert.match(text, /opening model/i);
  assert.match(text, /20 styles/i);
  assert.match(text, /seven layers/i);
  assert.match(text, /references\/app-models\.md/);
  assert.match(text, /references\/visual-directions\.md/);
  assert.match(text, /references\/first-screen\.md/);
  assert.match(screens, /First element follows the model/i);
  assert.match(screens, /One-task tool: action first, no header, no plans/i);
  assert.match(screens, /Multi-function: main action first/i);
  assert.match(screens, /Campaign: message first/i);
  assert.match(screens, /cue at 320/i);
  assert.match(screens, /precedes secondary and copy/i);
  assert.doesNotMatch(text + screens, /skip product discovery/i);
});

test('the app-model reference covers the model set and questions', () => {
  const text = readFileSync(
    path.join(skillsDir, 'ks-design', 'references', 'app-models.md'),
    'utf8',
  );
  for (const model of [
    'Dashboard',
    'Direct tool / Workspace',
    'Catalog',
    'Feed',
    'Inbox',
    'Landing',
    'Map-first',
    'Player / immersive',
  ]) {
    assert.match(text, new RegExp(`\\| ${model} \\|`), `missing model ${model}`);
  }
  assert.match(text, /Twelve intents/);
  assert.match(text, /can combine/);
  assert.match(text, /Task versus message/);
  assert.match(text, /Single-purpose utility/);
  assert.match(text, /Multi-function task/);
  assert.match(text, /Navigation patterns/);
  assert.match(text, /Output template/);
  assert.match(text, /\| A11 /);
  assert.match(text, /\| B14 /);
  assert.match(text, /\| C15 /);
});

test('the visual-directions reference separates identity from structure', () => {
  const text = readFileSync(
    path.join(skillsDir, 'ks-design', 'references', 'visual-directions.md'),
    'utf8',
  );
  for (const identity of [
    'Corporate classic',
    'Corporate premium / luxury',
    'Technological / modern SaaS',
    'Friendly commercial',
    'Minimalist',
    'Editorial / Swiss',
    'Promotional / high-stimulus retail',
    'Financial / data terminal',
    'Fitness / sport',
    'Wellness / natural / organic',
    'Gamified / playful',
    'Futuristic / sci-fi / cyberpunk',
    'Vintage / retro',
    'Brutalist / neo-brutalist',
    'Glassmorphism',
    'Neumorphism / soft UI',
    'Flat / Flat 2.0',
    '3D / claymorphism',
    'Skeuomorphism',
    'Native platform / design system',
  ]) {
    assert.match(text, new RegExp(`\\| ${identity} \\|`), `missing identity ${identity}`);
  }
  assert.match(text, /Five dimensions/);
  assert.match(text, /recolor is not a new direction/);
  assert.match(text, /Palette families/);
  assert.match(text, /Layout compositions/);
  assert.match(text, /Color roles/);
});

test('every skill description names a trigger', () => {
  for (const id of entries) {
    const text = readFileSync(path.join(skillsDir, id, 'SKILL.md'), 'utf8');
    const description = /^description:\s*"?(.+?)"?$/m.exec(text)?.[1] ?? '';
    assert.match(description, /Use\s+(when|after|before|for|at|during|in)\b/i, `${id}: description lacks a trigger`);
  }
});
