# M1 end-to-end validation

**Date:** 2026-12-01
**Goal:** verify a clean install of the M1 package from init to a small task, and
fix what the validation exposes.
**Model:** `opencode-go/deepseek-v4.1-flash`, OpenCode 2.4.0.

## Setup

Fresh directory outside the repository:

```bash
node bin/cli.mjs init --target opencode
node bin/cli.mjs scan
node bin/cli.mjs profile set testing beginner
node bin/cli.mjs profile set implementation intermediate
node bin/cli.mjs policy install
node bin/cli.mjs doctor
```

`init` installed the router, profile, eight skills, memory, and scripts. `scan`
detected npm/javascript, wrote `project.json`, `PROJECT.md`, and a starter
`verify.json` (test level 1, hookLevel 2). `policy install` wrote the OpenCode
plugin and merged permissions. `doctor` returned **0 errors, 0 warnings**.

## Verification levels

| Command | Result |
|---|---|
| `verify --level 1` | test only, 1/1 pass, 1 skipped |
| `verify --level 2` | same, 1/1 pass |
| `verify --level 3` | test + acceptance, 2/2 pass after the task |

The acceptance check correctly failed at level 3 before `double` existed, then
passed after implementation.

## Agent task

Prompt: “Use the agent-kit workflow. Add a `double(n)` function in `src/math.js`
and a test in `test/math.test.js`. Keep it small.”

Observed:

- read the router, project profile, and target files;
- chose **Direct** and skipped skill loading;
- added `double` and a test in two edits;
- ran the focused test and `verify.mjs` at level 1 (1/1);
- explained the why and one pitfall, consistent with the beginner testing profile;
- 10 tool calls (2 edit, 5 read, 3 shell), 46,509 uncached input + 281,728 cache
  read, 1,023 output.

The explanation was concise, not a tutorial. The agent did not load `ak-build` for
a one-file change, which is the intended Direct path.

## Findings and fixes

1. **`doctor` warned on a profile edit.** Preserved files are user-editable, so the
   hash check now skips `preserve` entries. Added a test.
2. **`init` did not create a verify config.** `scan` now generates a starter
   `verify.json` from detected commands: test at level 1, build/lint/typecheck at
   level 2; it never overwrites an existing config. Added a test.

## Limits

- One model, one task, one run; not a benchmark.
- No human beginner/expert pair yet; the learning claim remains unverified.
- The agent used 10 tools against a budget of 8; the budget is advisory, not a hard
  stop.
- The policy plugin was validated separately (`read .env` blocked with `--auto`),
  not in this task.

## Verdict

The M1 path works end to end: install, project profile, learner profile,
enforcement, adaptive verification, and a small task. Two UX defects were found
and fixed. No outcome or learning claim follows from this validation.
