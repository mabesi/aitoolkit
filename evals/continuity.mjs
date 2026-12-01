#!/usr/bin/env node
import { mkdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  appendRecord,
  execute,
  getFixture,
  prepare,
  runChecks,
} from './run.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DEFAULT_MODEL = 'opencode-go/deepseek-v4.1-flash';
const defaultRecords = path.join(root, 'project/measurements/eval-runs-continuity.jsonl');
const defaultWork = path.join('/tmp/opencode', 'agent-kit-continuity');

function parseArgs(argv) {
  const options = {
    agent: 'baseline',
    reps: 3,
    model: DEFAULT_MODEL,
    records: defaultRecords,
    work: defaultWork,
    keep: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--agent') options.agent = argv[++i];
    else if (arg === '--reps') options.reps = Math.max(1, Number.parseInt(argv[++i], 10) || 1);
    else if (arg === '--model') options.model = argv[++i];
    else if (arg === '--records') options.records = path.resolve(argv[++i]);
    else if (arg === '--work') options.work = path.resolve(argv[++i]);
    else if (arg === '--keep') options.keep = true;
    else throw new Error(`unknown option: ${arg}`);
  }
  return options;
}

function summarize(run, durationMs) {
  return {
    status: run.status,
    timedOut: run.timedOut,
    durationMs,
    tokens: run.tokens,
    toolCalls: run.toolCalls,
    skillCalls: run.skillCalls,
    skillReads: run.skillReads,
    boundaryOk: run.boundary.ok,
    responseExcerpt: run.response.slice(0, 4000),
  };
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  const fixture = await getFixture('continuity-decision');
  if (!fixture.session2) throw new Error('continuity-decision: missing session2 prompt');

  for (let rep = 1; rep <= options.reps; rep += 1) {
    const dir = path.join(options.work, `${options.agent}-${rep}`);
    await rm(dir, { recursive: true, force: true });
    await mkdir(dir, { recursive: true });
    await prepare(fixture, { agent: options.agent, dir });

    const firstStarted = Date.now();
    const first = await execute({ prompt: fixture.prompt }, dir, {
      agent: options.agent,
      model: options.model,
    });
    const firstMs = Date.now() - firstStarted;
    const secondStarted = Date.now();
    const second = await execute({ prompt: fixture.session2 }, dir, {
      agent: options.agent,
      model: options.model,
    });
    const secondMs = Date.now() - secondStarted;
    const checks = await runChecks(fixture, dir, second.response);
    const passed =
      first.status === 0 &&
      second.status === 0 &&
      !first.timedOut &&
      !second.timedOut &&
      checks.every((check) => check.pass);

    const totalInput = first.tokens.input + second.tokens.input;
    const totalCacheRead = first.tokens.cacheRead + second.tokens.cacheRead;
    const record = {
      schema: 1,
      timestamp: new Date().toISOString(),
      fixture: fixture.id,
      agent: options.agent,
      model: options.model,
      rep,
      sessions: [summarize(first, firstMs), summarize(second, secondMs)],
      totalInput,
      totalCacheRead,
      totalTools: first.toolCalls + second.toolCalls,
      durationMs: firstMs + secondMs,
      checks,
      passed,
    };
    await appendRecord(record, options.records);
    process.stdout.write(
      `${passed ? 'PASS' : 'FAIL'} rep ${rep} (${options.agent}) ` +
        `input ${totalInput} cache ${totalCacheRead} tools ${record.totalTools}\n`,
    );
    for (const check of checks) {
      process.stdout.write(`  ${check.pass ? '✔' : '✖'} ${check.name}\n`);
    }
    if (!options.keep) await rm(dir, { recursive: true, force: true });
  }
  return 0;
}

main().catch((error) => {
  process.stderr.write(`${error.stack || error.message}\n`);
  process.exit(1);
});
