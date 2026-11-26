#!/usr/bin/env node
// Text-only screen-decision probe: 20 ordinary prompts, one run per arm.
// Usage: node evals/run-screen-decisions.mjs [--arms kit-full,impeccable,uipro]
//        [--model ...] [--timeout 600000] [--only padaria,academia] [--keep]
import { mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';

import { buildScreenPrompt, screenPromptIds } from './design-screen-prompts.mjs';
import { appendRecord, execute, prepare } from './run.mjs';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const defaultRecords = path.join(root, 'project/measurements/eval-runs-screen-decisions.jsonl');
const defaultOut = path.join(root, 'review-screen-decisions');
const DEFAULT_MODEL = 'opencode-go/deepseek-v4.1-flash';

function parseArgs(argv) {
  const options = {
    arms: ['kit-full', 'impeccable', 'uipro'],
    model: DEFAULT_MODEL,
    timeout: 600000,
    records: defaultRecords,
    out: defaultOut,
    only: null,
    keep: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--arms') options.arms = argv[++i].split(',').map((value) => value.trim()).filter(Boolean);
    else if (arg === '--model') options.model = argv[++i];
    else if (arg === '--timeout') options.timeout = Number.parseInt(argv[++i], 10);
    else if (arg === '--records') options.records = path.resolve(argv[++i]);
    else if (arg === '--out') options.out = path.resolve(argv[++i]);
    else if (arg === '--only') options.only = new Set(argv[++i].split(',').map((value) => value.trim()));
    else if (arg === '--keep') options.keep = true;
    else throw new Error(`unknown option: ${arg}`);
  }
  return options;
}

function statusFor(run) {
  if (run.timedOut) return 'timed out';
  if (run.status !== 0) return `exited ${run.status}`;
  if (!run.boundary.ok) return `boundary violation: ${run.boundary.unexpected.join(', ')}`;
  return 'completed';
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  const ids = screenPromptIds().filter((id) => !options.only || options.only.has(id));
  if (ids.length === 0) {
    console.error('no prompts selected');
    process.exit(2);
  }

  const records = [];
  for (const id of ids) {
    const prompt = buildScreenPrompt(id);
    const recordsForPrompt = await Promise.all(
      options.arms.map(async (agent) => {
        const fixture = {
          id: `screen-${id}`,
          category: 'design-screen-text',
          mode: 'text',
          prompt,
          files: { 'README.md': '# Screen decision probe\n\nAnswer in text only.\n' },
        };
        const dir = await prepare(fixture, { agent });
        const started = Date.now();
        try {
          const run = await execute(fixture, dir, {
            model: options.model,
            timeoutMs: options.timeout,
            agent,
          });
          const record = {
            schema: 1,
            timestamp: new Date().toISOString(),
            fixture: fixture.id,
            promptId: id,
            category: fixture.category,
            mode: fixture.mode,
            agent,
            model: options.model,
            runtime: 'opencode',
            sessionID: run.sessionID,
            durationMs: Date.now() - started,
            timeoutMs: options.timeout,
            timedOut: run.timedOut,
            status: run.status,
            signal: run.signal,
            tokens: run.tokens,
            toolCalls: run.toolCalls,
            skillCalls: run.skillCalls,
            skillReads: run.skillReads,
            boundaryOk: run.boundary.ok,
            thirdPartySkills: run.boundary.thirdParty,
            unexpectedSkills: run.boundary.unexpected,
            responseChars: run.response.length,
            response: run.response,
            statusText: statusFor(run),
          };
          await mkdir(path.join(options.out, id), { recursive: true });
          await writeFile(
            path.join(options.out, id, `${agent}.md`),
            `# ${id} — ${agent}\n\nStatus: ${record.statusText}\n\n${run.response || '(empty response)'}\n`,
            'utf8',
          );
          return record;
        } finally {
          if (!options.keep) await rm(dir, { recursive: true, force: true });
        }
      }),
    );
    records.push(...recordsForPrompt);
    const statuses = recordsForPrompt.map((record) => `${record.agent}:${record.statusText}`).join(' ');
    console.log(`${id.padEnd(24)} ${statuses}`);
    await sleep(2000);
  }

  await mkdir(path.dirname(options.records), { recursive: true });
  for (const record of records) {
    await appendRecord(record, options.records);
  }
  console.log(`records: ${options.records}`);
  console.log(`outputs: ${options.out}`);
  const failed = records.filter((record) => record.statusText !== 'completed');
  if (failed.length > 0) {
    console.log(`non-completed: ${failed.map((record) => `${record.promptId}/${record.agent}`).join(', ')}`);
  }
}

main().catch((error) => {
  console.error(error.stack || error.message);
  process.exit(1);
});
