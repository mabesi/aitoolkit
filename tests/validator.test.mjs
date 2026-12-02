import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';

import {
  LIMITS,
  estimateTokens,
  parseFrontmatter,
  validateRouter,
  validateSkill,
} from '../lib/validator.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('estimateTokens is deterministic and non-zero', () => {
  assert.equal(estimateTokens('abcd'), 2);
  assert.equal(estimateTokens(''), 0);
});

test('parseFrontmatter reads flat fields', () => {
  const { data, error } = parseFrontmatter('---\nname: atk-test\ndescription: "x"\n---\nbody');
  assert.equal(error, null);
  assert.equal(data.name, 'atk-test');
  assert.equal(data.description, 'x');
});

test('parseFrontmatter rejects missing and unterminated frontmatter', () => {
  assert.equal(parseFrontmatter('# no frontmatter').error, 'missing frontmatter');
  assert.equal(parseFrontmatter('---\nname: x\n').error, 'unterminated frontmatter');
});

test('validateSkill accepts a minimal portable skill', () => {
  const text = '---\nname: atk-test\ndescription: Does a thing.\n---\n\nBody.\n';
  const result = validateSkill('atk-test', text);
  assert.deepEqual(result.errors, []);
  assert.deepEqual(result.warnings, []);
});

test('validateSkill rejects a name that does not match the directory', () => {
  const text = '---\nname: other\ndescription: x\n---\n';
  const result = validateSkill('atk-test', text);
  assert.ok(result.errors.some((error) => error.includes('does not match')));
});

test('validateSkill rejects missing description and invalid id', () => {
  const result = validateSkill('Bad_ID', '---\nname: Bad_ID\n---\n');
  assert.ok(result.errors.includes('missing description'));
  assert.ok(result.errors.some((error) => error.includes('invalid id')));
});

test('validateSkill warns on non-portable frontmatter', () => {
  const text = '---\nname: atk-test\ndescription: x\nallowed-tools: Bash\n---\n';
  const result = validateSkill('atk-test', text);
  assert.ok(result.warnings.some((warning) => warning.includes('allowed-tools')));
});

test('validateSkill fails above the hard token limit', () => {
  const body = 'x'.repeat(LIMITS.skillHardTokens * 4);
  const result = validateSkill('atk-test', `---\nname: atk-test\ndescription: x\n---\n${body}`);
  assert.ok(result.errors.some((error) => error.includes('hard token limit')));
});

test('the shipped router stays within its hard budget', () => {
  const text = readFileSync(path.join(root, 'templates/core/router.md'), 'utf8');
  const result = validateRouter(text);
  assert.deepEqual(result.errors, []);
  assert.ok(result.tokens <= LIMITS.routerTokens);
  assert.doesNotMatch(text, /skip `atk-design`/);
  assert.match(text, /one-line\s+brief/);
  assert.match(text, /Skills \(opt-in\)/);
  assert.match(text, /new project → `atk-plan`/);
  assert.match(text, /missing identity denies/);
});
