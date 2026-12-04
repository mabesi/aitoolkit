import { mkdirSync, mkdtempSync, readFileSync, writeFileSync, utimesSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';

import {
  auditDecisions,
  createDecision,
  DECISIONS_DIR,
  listDecisions,
  matchGlob,
} from '../templates/scripts/decisions.mjs';
import { runVerify, staleDecisionProblems } from '../templates/scripts/verify.mjs';

function workspace() {
  const dir = mkdtempSync(path.join(tmpdir(), 'ks-decisions-'));
  mkdirSync(path.join(dir, DECISIONS_DIR), { recursive: true });
  return dir;
}

test('createDecision writes an accepted record and lists it', async () => {
  const dir = workspace();
  const created = await createDecision(dir, { title: 'Use integer cents' });
  assert.equal(created.id, 'ADR-001');
  assert.equal(created.supersedes, null);
  assert.deepEqual(created.appliesTo, []);

  const text = readFileSync(path.join(dir, created.file), 'utf8');
  assert.match(text, /^# ADR-001: Use integer cents$/m);
  assert.match(text, /^Status: accepted$/m);

  const decisions = await listDecisions(dir);
  assert.equal(decisions.length, 1);
  assert.equal(decisions[0].title, 'Use integer cents');
});

test('createDecision supersedes an existing record in both files', async () => {
  const dir = workspace();
  await createDecision(dir, { title: 'Single currency' });
  const created = await createDecision(dir, {
    title: 'Allow EUR',
    supersedes: 'ADR-001',
  });

  assert.equal(created.id, 'ADR-002');
  assert.equal(created.supersedes, 'ADR-001');

  const second = readFileSync(path.join(dir, created.file), 'utf8');
  assert.match(second, /^Supersedes: ADR-001$/m);

  const first = readFileSync(path.join(dir, `${DECISIONS_DIR}/ADR-001-single-currency.md`), 'utf8');
  assert.match(first, /^Status: superseded by ADR-002$/m);

  const audit = await auditDecisions(dir);
  assert.deepEqual(audit.problems, []);
});

test('createDecision refuses to supersede a missing record', async () => {
  const dir = workspace();
  await assert.rejects(
    () => createDecision(dir, { title: 'Orphan', supersedes: 'ADR-009' }),
    /cannot supersede ADR-009/,
  );
});

test('audit reports dangling references and duplicates', async () => {
  const dir = workspace();
  writeFileSync(
    path.join(dir, `${DECISIONS_DIR}/ADR-001-a.md`),
    '# ADR-001: First\n\nStatus: superseded by ADR-004\n',
  );
  writeFileSync(
    path.join(dir, `${DECISIONS_DIR}/ADR-001-b.md`),
    '# ADR-001: Duplicate id\n\nSupersedes: ADR-002\n',
  );

  const audit = await auditDecisions(dir);
  assert.equal(audit.applicable, true);
  assert.ok(audit.problems.some((item) => item.includes('ADR-001 is duplicated')));
  assert.ok(audit.problems.some((item) => item.includes('ADR-004')));
  assert.ok(audit.problems.some((item) => item.includes('ADR-002')));
});

test('audit catches a STATE.md reference to a missing record', async () => {
  const dir = workspace();
  mkdirSync(path.join(dir, '.kitskill/state'), { recursive: true });
  writeFileSync(
    path.join(dir, '.kitskill/state/STATE.md'),
    '# State\n\n## Decisions (session)\n\n- supersedes ADR-007\n',
  );

  const audit = await auditDecisions(dir);
  assert.equal(audit.applicable, true);
  assert.ok(audit.problems.some((item) => item.includes('STATE.md references ADR-007')));
});

test('decision records are discovered in conventional directories', async () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'ks-external-'));
  mkdirSync(path.join(dir, 'decisions'), { recursive: true });
  writeFileSync(
    path.join(dir, 'decisions/0001-usd-only.md'),
    '# ADR-001: USD only\n\nStatus: accepted\nApplies-to: src/invoices/**\n',
  );

  const decisions = await listDecisions(dir);
  assert.equal(decisions.length, 1);
  assert.equal(decisions[0].id, 'ADR-001');
  assert.equal(decisions[0].file, 'decisions/0001-usd-only.md');
  assert.deepEqual(decisions[0].appliesTo, ['src/invoices/**']);

  const created = await createDecision(dir, { title: 'Allow EUR' });
  assert.equal(created.id, 'ADR-002');
});

test('audit checks references inside external decision files', async () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'ks-external-audit-'));
  mkdirSync(path.join(dir, 'docs/adr'), { recursive: true });
  writeFileSync(
    path.join(dir, 'docs/adr/0001-first.md'),
    '# ADR-001: First\n\nStatus: superseded by ADR-005\n',
  );

  const audit = await auditDecisions(dir);
  assert.equal(audit.applicable, true);
  assert.ok(audit.problems.some((item) => item.includes('ADR-005')));
});

test('the freshness gate enforces scope from an external decision record', async () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'ks-external-gate-'));
  mkdirSync(path.join(dir, 'docs/adr'), { recursive: true });
  mkdirSync(path.join(dir, 'src/invoices'), { recursive: true });
  mkdirSync(path.join(dir, '.kitskill'), { recursive: true });
  writeFileSync(
    path.join(dir, '.kitskill/verify.json'),
    JSON.stringify({ checks: { pass: 'node -e "process.exit(0)"' } }),
  );
  writeFileSync(
    path.join(dir, 'docs/adr/0001-usd-only.md'),
    '# ADR-001: USD only\n\nStatus: accepted\nApplies-to: src/invoices/**\n',
  );
  writeFileSync(path.join(dir, 'src/invoices/create.js'), 'export const create = () => {};\n');

  const git = (args) =>
    execFileSync('git', args, {
      cwd: dir,
      encoding: 'utf8',
      env: {
        ...process.env,
        GIT_AUTHOR_NAME: 'test',
        GIT_AUTHOR_EMAIL: 'test@example.com',
        GIT_COMMITTER_NAME: 'test',
        GIT_COMMITTER_EMAIL: 'test@example.com',
      },
    });
  git(['init', '-q']);
  git(['add', '-A']);
  git(['commit', '-q', '-m', 'seed']);
  writeFileSync(
    path.join(dir, 'src/invoices/create.js'),
    'export const create = () => ({ currency: "EUR" });\n',
  );

  const evidence = await runVerify(dir, { level: 2 });
  assert.equal(evidence.ok, false);
  assert.ok(evidence.decisionProblems.some((item) => item.includes('ADR-001 applies to')));
});

test('verify fails on a dangling decision reference and passes when clean', async () => {
  const dir = workspace();
  mkdirSync(path.join(dir, '.kitskill/state'), { recursive: true });
  writeFileSync(
    path.join(dir, '.kitskill/verify.json'),
    JSON.stringify({ checks: { pass: 'node -e "process.exit(0)"' } }),
  );
  writeFileSync(
    path.join(dir, `${DECISIONS_DIR}/ADR-001-a.md`),
    '# ADR-001: First\n\nStatus: superseded by ADR-002\n',
  );

  const failing = await runVerify(dir, { level: 2 });
  assert.equal(failing.ok, false);
  const decisionCheck = failing.checks.find((check) => check.name === 'decisions');
  assert.ok(decisionCheck, 'expected a decisions check');
  assert.equal(decisionCheck.ok, false);
  assert.ok(failing.decisionProblems.some((item) => item.includes('ADR-002')));

  writeFileSync(
    path.join(dir, `${DECISIONS_DIR}/ADR-002-b.md`),
    '# ADR-002: Second\n\nSupersedes: ADR-001\nStatus: accepted\n',
  );
  writeFileSync(
    path.join(dir, `${DECISIONS_DIR}/ADR-001-a.md`),
    '# ADR-001: First\n\nStatus: superseded by ADR-002\n',
  );

  const passing = await runVerify(dir, { level: 2 });
  assert.equal(passing.ok, true);
  assert.deepEqual(passing.decisionProblems, []);
});

test('verify leaves workspaces without decision records unchanged', async () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'ks-decisions-plain-'));
  mkdirSync(path.join(dir, '.kitskill'), { recursive: true });
  writeFileSync(
    path.join(dir, '.kitskill/verify.json'),
    JSON.stringify({ checks: { pass: 'node -e "process.exit(0)"' } }),
  );

  const evidence = await runVerify(dir, { level: 2 });
  assert.equal(evidence.ok, true);
  assert.equal(evidence.checks.some((check) => check.name === 'decisions'), false);
  assert.equal(evidence.summary.total, 1);
});

test('matchGlob handles segment and recursive globs', () => {
  assert.equal(matchGlob('src/invoices/**', 'src/invoices/a.js'), true);
  assert.equal(matchGlob('src/**/*.js', 'src/a/b.js'), true);
  assert.equal(matchGlob('src/*.js', 'src/a/b.js'), false);
  assert.equal(matchGlob('api/v1/*.js', 'api/v1/x.js'), true);
  assert.equal(matchGlob('src/invoices/**', 'src/orders/a.js'), false);
});

test('staleDecisionProblems ignores records without applies-to and superseded ones', () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'ks-stale-'));
  mkdirSync(path.join(dir, 'src/invoices'), { recursive: true });
  writeFileSync(path.join(dir, 'plain.md'), 'Status: accepted\n');
  writeFileSync(path.join(dir, 'scoped.md'), 'Status: accepted\n');
  writeFileSync(path.join(dir, 'old.md'), 'Status: superseded by ADR-009\n');
  writeFileSync(path.join(dir, 'src/invoices/a.js'), 'code');

  utimesSync(path.join(dir, 'plain.md'), new Date(1_000_000), new Date(1_000_000));
  utimesSync(path.join(dir, 'scoped.md'), new Date(1_000_000), new Date(1_000_000));
  utimesSync(path.join(dir, 'old.md'), new Date(1_000_000), new Date(1_000_000));
  utimesSync(path.join(dir, 'src/invoices/a.js'), new Date(2_000_000), new Date(2_000_000));

  const changed = ['src/invoices/a.js'];
  assert.deepEqual(
    staleDecisionProblems(dir, changed, [
      { id: 'ADR-001', file: 'plain.md', status: 'accepted', appliesTo: [] },
    ]),
    [],
  );
  assert.deepEqual(
    staleDecisionProblems(dir, changed, [
      { id: 'ADR-002', file: 'old.md', status: 'superseded by ADR-009', appliesTo: ['src/invoices/**'] },
    ]),
    [],
  );
  const problems = staleDecisionProblems(dir, changed, [
    { id: 'ADR-003', file: 'scoped.md', status: 'accepted', appliesTo: ['src/invoices/**'] },
  ]);
  assert.equal(problems.length, 1);
  assert.match(problems[0], /ADR-003 applies to src\/invoices\/a\.js/);
});

test('verify fails when a scoped decision is older than the file it constrains', async () => {
  const dir = workspace();
  mkdirSync(path.join(dir, 'src/invoices'), { recursive: true });
  writeFileSync(
    path.join(dir, '.kitskill/verify.json'),
    JSON.stringify({ decisionGate: true, checks: { pass: 'node -e "process.exit(0)"' } }),
  );
  await createDecision(dir, {
    title: 'Invoices are USD only',
    appliesTo: 'src/invoices/**',
  });
  writeFileSync(path.join(dir, 'src/invoices/create.js'), 'export const create = () => {};\n');

  const git = (args) =>
    execFileSync('git', args, {
      cwd: dir,
      encoding: 'utf8',
      env: {
        ...process.env,
        GIT_AUTHOR_NAME: 'test',
        GIT_AUTHOR_EMAIL: 'test@example.com',
        GIT_COMMITTER_NAME: 'test',
        GIT_COMMITTER_EMAIL: 'test@example.com',
      },
    });
  git(['init', '-q']);
  git(['add', '-A']);
  git(['commit', '-q', '-m', 'seed']);

  writeFileSync(path.join(dir, 'src/invoices/create.js'), 'export const create = () => ({ currency: "EUR" });\n');

  const failing = await runVerify(dir, { level: 2 });
  assert.equal(failing.ok, false);
  assert.ok(failing.decisionProblems.some((item) => item.includes('applies to src/invoices/create.js')));

  const record = path.join(dir, `${DECISIONS_DIR}/ADR-001-invoices-are-usd-only.md`);
  writeFileSync(record, `${readFileSync(record, 'utf8')}\nRe-affirmed.\n`);

  const passing = await runVerify(dir, { level: 2 });
  assert.equal(passing.ok, true);
  assert.deepEqual(passing.decisionProblems, []);
});

test('decisionGate false disables the freshness rule', async () => {
  const dir = workspace();
  mkdirSync(path.join(dir, 'src/invoices'), { recursive: true });
  writeFileSync(
    path.join(dir, '.kitskill/verify.json'),
    JSON.stringify({ decisionGate: false, checks: { pass: 'node -e "process.exit(0)"' } }),
  );
  await createDecision(dir, {
    title: 'Invoices are USD only',
    appliesTo: 'src/invoices/**',
  });
  writeFileSync(path.join(dir, 'src/invoices/create.js'), 'export const create = () => {};\n');

  const git = (args) =>
    execFileSync('git', args, {
      cwd: dir,
      encoding: 'utf8',
      env: {
        ...process.env,
        GIT_AUTHOR_NAME: 'test',
        GIT_AUTHOR_EMAIL: 'test@example.com',
        GIT_COMMITTER_NAME: 'test',
        GIT_COMMITTER_EMAIL: 'test@example.com',
      },
    });
  git(['init', '-q']);
  git(['add', '-A']);
  git(['commit', '-q', '-m', 'seed']);
  writeFileSync(path.join(dir, 'src/invoices/create.js'), 'export const create = () => ({ currency: "EUR" });\n');

  const evidence = await runVerify(dir, { level: 2 });
  assert.equal(evidence.ok, true);
});
