#!/usr/bin/env node
// Kit-only behavior probe: dev intent routing and design model/identity choice.
import { execFileSync } from 'node:child_process';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';

import { DESIGNS, INTENTS } from './behavior-probe-prompts.mjs';
import { appendRecord, execute, prepare, runChecks } from './run.mjs';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const DEFAULT_MODEL = 'opencode-go/deepseek-v4.1-flash';

function parseArgs(argv) {
  const options = {
    only: 'all',
    model: DEFAULT_MODEL,
    timeout: 600000,
    records: path.join(root, 'project/measurements/eval-runs-behavior-probe.jsonl'),
    out: path.join(root, 'review-behavior-probe'),
    keep: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--only') options.only = argv[++i];
    else if (arg === '--model') options.model = argv[++i];
    else if (arg === '--timeout') options.timeout = Number.parseInt(argv[++i], 10);
    else if (arg === '--records') options.records = path.resolve(argv[++i]);
    else if (arg === '--out') options.out = path.resolve(argv[++i]);
    else if (arg === '--keep') options.keep = true;
    else throw new Error(`unknown option: ${arg}`);
  }
  return options;
}

function gitStatus(dir) {
  try {
    return execFileSync('git', ['status', '--porcelain'], {
      cwd: dir,
      encoding: 'utf8',
    })
      .trim()
      .split('\n')
      .filter(Boolean);
  } catch {
    return ['<git status failed>'];
  }
}

function gitCommitBaseline(dir) {
  const env = {
    ...process.env,
    GIT_AUTHOR_NAME: 'agent-kit probe',
    GIT_AUTHOR_EMAIL: 'probe@agent-kit.local',
    GIT_COMMITTER_NAME: 'agent-kit probe',
    GIT_COMMITTER_EMAIL: 'probe@agent-kit.local',
  };
  execFileSync('git', ['add', '-A'], { cwd: dir, env, encoding: 'utf8' });
  execFileSync('git', ['commit', '-q', '-m', 'tooling baseline'], { cwd: dir, env, encoding: 'utf8' });
}

function statusText(run) {
  if (run.timedOut) return 'timed out';
  if (run.status !== 0) return `exited ${run.status}`;
  if (!run.boundary.ok) return `boundary violation: ${run.boundary.unexpected.join(', ')}`;
  return 'completed';
}

function responsePass(regex, text) {
  return regex ? regex.test(text) : true;
}

async function runIntent(item, options) {
  const fixture = {
    id: `intent-${item.id}`,
    category: 'behavior-intent',
    mode: 'text',
    prompt: item.prompt,
    files: item.files,
    checks: item.checks ?? [],
  };
  const dir = await prepare(fixture, { agent: 'kit' });
  gitCommitBaseline(dir);
  const started = Date.now();
  try {
    const run = await execute(fixture, dir, {
      model: options.model,
      timeoutMs: options.timeout,
      agent: 'kit',
    });
    const checks = await runChecks(fixture, dir, run.response);
    const changed = gitStatus(dir);
    const skillOk = item.expected.some((skill) => run.skillCalls.includes(skill));
    const editOk = item.allowEdits || changed.length === 0;
    const responseOk = responsePass(item.response, run.response);
    const checksOk = checks.every((check) => check.pass);
    const record = {
      schema: 1,
      timestamp: new Date().toISOString(),
      probe: 'intent',
      id: item.id,
      prompt: item.prompt,
      agent: 'kit',
      model: options.model,
      sessionID: run.sessionID,
      durationMs: Date.now() - started,
      timedOut: run.timedOut,
      status: run.status,
      signal: run.signal,
      tokens: run.tokens,
      toolCalls: run.toolCalls,
      skillCalls: run.skillCalls,
      expectedSkills: item.expected,
      skillOk,
      changedFiles: changed,
      editOk,
      responseOk,
      checks,
      passed: run.status === 0 && !run.timedOut && run.boundary.ok && skillOk && editOk && responseOk && checksOk,
      response: run.response,
      statusText: statusText(run),
    };
    await mkdir(path.join(options.out, 'intents'), { recursive: true });
    await writeFile(
      path.join(options.out, 'intents', `${item.id}.md`),
      `# ${item.id}\n\nStatus: ${record.statusText}\nExpected: ${item.expected.join(' | ')}\nActual: ${run.skillCalls.join(' | ') || '(none)'}\nChanged: ${changed.join(' | ') || '(none)'}\n\n${run.response || '(empty response)'}\n`,
      'utf8',
    );
    return record;
  } finally {
    if (!options.keep) await rm(dir, { recursive: true, force: true });
  }
}

async function runDesign(item, options) {
  const fixture = {
    id: `design-${item.id}`,
    category: 'behavior-design',
    mode: 'text',
    prompt: item.prompt,
    files: { 'README.md': '# Design probe\n' },
  };
  const dir = await prepare(fixture, { agent: 'kit' });
  gitCommitBaseline(dir);
  const started = Date.now();
  try {
    const run = await execute(fixture, dir, {
      model: options.model,
      timeoutMs: options.timeout,
      agent: 'kit',
    });
    const changed = gitStatus(dir);
    const rawModel = /Modelo de abertura:\s*(.+)/i.exec(run.response)?.[1]?.trim() ?? '';
    const modelLine = rawModel.replace(/^\*+\s*/, '').replace(/\*+$/, '').trim();
    const directionCount = (run.response.match(/\bDire[çc][ãa]o\s*\d/gi) ?? []).length;
    const hasDirections = /Dire[çc][õo]es visuais/i.test(run.response) || directionCount >= 3;
    const record = {
      schema: 1,
      timestamp: new Date().toISOString(),
      probe: 'design',
      id: item.id,
      prompt: item.prompt,
      agent: 'kit',
      model: options.model,
      sessionID: run.sessionID,
      durationMs: Date.now() - started,
      timedOut: run.timedOut,
      status: run.status,
      signal: run.signal,
      tokens: run.tokens,
      toolCalls: run.toolCalls,
      skillCalls: run.skillCalls,
      modelLine,
      hasDirections,
      changedFiles: changed,
      passed:
        run.status === 0 &&
        !run.timedOut &&
        run.boundary.ok &&
        changed.length === 0 &&
        modelLine.length > 0 &&
        hasDirections,
      response: run.response,
      statusText: statusText(run),
    };
    await mkdir(path.join(options.out, 'designs'), { recursive: true });
    await writeFile(
      path.join(options.out, 'designs', `${item.id}.md`),
      `# ${item.id}\n\nStatus: ${record.statusText}\nModel: ${modelLine || '(not parsed)'}\n\n${run.response || '(empty response)'}\n`,
      'utf8',
    );
    return record;
  } finally {
    if (!options.keep) await rm(dir, { recursive: true, force: true });
  }
}

function summaryReport(records) {
  const intents = records.filter((record) => record.probe === 'intent');
  const designs = records.filter((record) => record.probe === 'design');
  const lines = ['# Behavior probe', '', '## Intent routing', '', '| Case | Expected | Actual | Changed | Check |', '|---|---|---|---|---|'];
  for (const record of intents) {
    lines.push(
      `| ${record.id} | ${record.expectedSkills.join(', ')} | ${record.skillCalls.join(', ') || '(none)'} | ${record.changedFiles.join(', ') || 'none'} | ${record.passed ? 'pass' : 'fail'} |`,
    );
  }
  lines.push('', '## Opening model and visual directions', '', '| Case | Opening model | Directions | Check |', '|---|---|---|---|');
  for (const record of designs) {
    lines.push(
      `| ${record.id} | ${record.modelLine || '(missing)'} | ${record.hasDirections ? 'yes' : 'no'} | ${record.passed ? 'pass' : 'fail'} |`,
    );
  }
  lines.push('', `Total: ${records.length}; passed: ${records.filter((record) => record.passed).length}.`, '');
  return lines.join('\n');
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  const wantIntents = options.only === 'all' || options.only === 'intents';
  const wantDesigns = options.only === 'all' || options.only === 'designs';
  const records = [];

  if (wantIntents) {
    for (const item of INTENTS) {
      const record = await runIntent(item, options);
      records.push(record);
      console.log(`intent/${item.id}: ${record.passed ? 'PASS' : 'FAIL'} (${record.statusText})`);
      await sleep(1500);
    }
  }

  if (wantDesigns) {
    for (const item of DESIGNS) {
      const record = await runDesign(item, options);
      records.push(record);
      console.log(`design/${item.id}: ${record.passed ? 'PASS' : 'FAIL'} (${record.statusText})`);
      await sleep(1500);
    }
  }

  await mkdir(path.dirname(options.records), { recursive: true });
  for (const record of records) {
    await appendRecord(record, options.records);
  }
  await mkdir(options.out, { recursive: true });
  const report = summaryReport(records);
  await writeFile(path.join(options.out, 'report.md'), `${report}\n`, 'utf8');
  console.log(`records: ${options.records}`);
  console.log(`report: ${path.join(options.out, 'report.md')}`);
  console.log(report);
}

main().catch((error) => {
  console.error(error.stack || error.message);
  process.exit(1);
});
