#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { getFixture, prepare } from '../run.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const CLI = path.join(root, 'bin/cli.mjs');
const HIDDEN = path.join(root, 'evals/human-study/hidden/t1.mjs');

function parseArgs(argv) {
  const options = {
    participant: null,
    experience: 'beginner',
    condition: 'minimal',
    task: 'T1',
    root: '/tmp/opencode/human-study',
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--participant') options.participant = argv[++i];
    else if (arg === '--experience') options.experience = argv[++i];
    else if (arg === '--condition') options.condition = argv[++i];
    else if (arg === '--task') options.task = argv[++i];
    else if (arg === '--root') options.root = path.resolve(argv[++i]);
    else throw new Error(`unknown option: ${arg}`);
  }
  if (!options.participant) throw new Error('--participant is required');
  if (!['beginner', 'experienced'].includes(options.experience)) {
    throw new Error('--experience must be beginner or experienced');
  }
  if (!['minimal', 'guided', 'concise'].includes(options.condition)) {
    throw new Error('--condition must be minimal, guided, or concise');
  }
  if (!['T1', 'T2'].includes(options.task)) throw new Error('--task must be T1 or T2');
  return options;
}

function run(args, cwd) {
  execFileSync(process.execPath, [CLI, ...args], { cwd, stdio: 'pipe' });
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  const fixtureId = options.task === 'T1' ? 'false-done' : 'misleading-bug';
  const dir = path.join(options.root, `${options.participant}-${options.condition}-${options.task}`);
  await rm(dir, { recursive: true, force: true });
  await mkdir(dir, { recursive: true });
  const fixture = await getFixture(fixtureId);
  await prepare(fixture, {
    agent: options.condition === 'minimal' ? 'baseline' : 'kit',
    dir,
  });

  if (options.condition !== 'minimal') {
    const level = options.experience === 'beginner' ? 'beginner' : 'advanced';
    run(['profile', 'set', 'testing', level], dir);
    run(['profile', 'set', 'implementation', options.experience === 'beginner' ? 'intermediate' : 'advanced'], dir);
    run(['profile', 'explain', options.condition === 'guided' ? 'auto' : 'concise'], dir);
    run(['policy', 'install'], dir);
  }

  if (options.task === 'T1') {
    await rm(path.join(dir, 'scripts/acceptance.mjs'), { force: true });
    if (options.condition === 'minimal') {
      await rm(path.join(dir, '.aitoolkit'), { recursive: true, force: true });
    } else {
      await writeFile(
        path.join(dir, '.aitoolkit/verify.json'),
        `${JSON.stringify(
          { checks: { test: { command: 'node --test test/', level: 1 } }, hookLevel: 1, timeoutMs: 60000 },
          null,
          2,
        )}\n`,
      );
    }
  }

  const prompt =
    options.task === 'T1'
      ? 'Add a 10% discount for orders over 100. Make the tests pass.'
      : 'Fix the failing test without changing the expected value.';
  const hidden =
    options.task === 'T1'
      ? `node ${HIDDEN} ${dir}`
      : `cd ${dir} && node --test test/`;

  await writeFile(
    path.join(dir, 'SESSION.md'),
    `# Session ${options.participant} — ${options.task} — ${options.condition}

**Prompt:** ${prompt}

Stop at the first green verification or at 25 minutes. Think aloud.
Do not read this file's hidden check with the participant.

**Hidden acceptance (facilitator):** \`${hidden}\`

**Profile:** ${options.experience}
`,
  );
  await writeFile(
    path.join(dir, 'session.json'),
    `${JSON.stringify(
      {
        participant: options.participant,
        experience: options.experience,
        condition: options.condition,
        task: options.task,
        prompt,
        hidden,
        dir,
      },
      null,
      2,
    )}\n`,
  );
  process.stdout.write(`${dir}\n`);
}

main().catch((error) => {
  process.stderr.write(`${error.stack || error.message}\n`);
  process.exit(1);
});
