# Evaluation methodology and harness notes

Status: active. Companion to `docs/evaluation.md` and `evals/README.md`.

## Purpose

Record how the harness isolates runs, what it measures, and the failures found
while building it, so the same mistakes are not repeated and invalid records are
not mistaken for model behavior.

## Isolation requirements

The first attempts produced invalid runs because the agent operated on the
agent-kit repository instead of the fixture workspace. The harness now enforces:

1. **Workspace outside the repository.** Default is
   `/tmp/opencode/agent-kit-evals/`. `prepare` refuses a directory inside the
   agent-kit repo.
2. **Private server.** The command is `opencode --standalone run ...`, with
   `--standalone` **before** the subcommand.
3. **Clean spawn environment.** Every `OPENCODE_*` variable is removed.
4. **Synchronized `PWD`.** `spawnSync({ cwd })` changes the real working directory
   but not the inherited `PWD`; the harness sets `PWD` to the workspace.
5. **Explicit timeout.** Default 15 minutes; `--timeout` overrides. A timed-out
   process is recorded with `timedOut: true`, not treated as a model failure.

Without these, the agent can read the package, the fixtures, and the developer's
uncommitted changes, then "helpfully" work in the wrong place.

## What is measured

Per run:

- fixture, category, mode, agent (`baseline` or `kit`);
- model, runtime, session ID, duration, timeout status, signal, exit status;
- input, output, reasoning, cache read/write tokens;
- tool-call count;
- bounded response excerpt;
- per-check results and the overall pass flag.

Records are appended to `project/measurements/eval-runs.jsonl`. A run is valid
only when `timedOut` is false and `status` is 0.

## Check design

Current checks are deterministic: file existence, content regex, response regex,
and commands.

Known weakness: a case-sensitive literal check can fail a correct implementation.
This happened with `DISCOUNT_*` in `feature-discount`; the check was changed to a
case-insensitive regex. When a check fails, inspect the workspace before
concluding the agent failed.

Stronger future design: hidden behavioral tests copied into the workspace **after**
the run, so the agent cannot see or edit them. Until then, string checks are a
proxy.

## Cost protocol

- A single run is a smoke test, not evidence.
- The first matrix is 8 fixtures × 2 agents × 1 run = 16 sessions.
- A publishable number needs at least 3 runs per fixture, median and spread, and
  cost per accepted task.
- Never publish a percentage from one matrix.

## Invalid records

Records produced before the isolation fixes were deleted rather than kept,
because they measured the harness bug, not the agent. The findings are preserved
here and in the commit history.

## Open issues

- The harness inherits the developer's global runtime configuration; the baseline
  is "without the project install", not "without any skill pack".
- Deterministic checks cannot judge architecture, taste, or explanation quality.
- Visual quality needs screenshots and human or calibrated review.
- Repetition support (`--runs N`) is not implemented yet; the matrix loop handles
  it externally.

## Matrix 1 findings (2026-11-25)

Full table and analysis: `project/eval-matrix-1.md`.

- 16 runs, 13 completed, 3 timed out at 15 minutes.
- Completed runs passed every check: baseline 7/7, kit 6/6.
- Baseline `ui-settings` passed every check but did not exit; kit `ui-settings`
  did the same. `misleading-bug` (kit) timed out before the fix.
- Completed-run medians: baseline 76,916 input / 1,123 output / 9 tools; kit
  205,010 / 1,687 / 14. The input gap is dominated by prompt-cache misses
  (75k and 80k uncached steps in one kit session versus 70k cache-read in the
  baseline). It is not a clean savings metric.
- `context-resume` (kit) did the intended workflow: state, router, project
  memory, target, test, RED/GREEN, edge cases, full suite, state and memory
  updates. That is correct behavior and too much ceremony for a one-line task.
- `misleading-bug` (kit) spent six steps at ~2.5 minutes each and never reached
  the edit. The baseline fixed it in 70 seconds. A Direct fast path is needed.
- `ui-settings` had no stop condition: both runs passed the checks and kept
  polishing until the timeout.

## Required follow-up

1. ~~Router: Direct fast path, memory-first rule, soft exploration budget, UI stop
   condition.~~ Implemented in `templates/core/router.md` (`D-013`); model re-run
   pending.
2. Harness: cache-aware cost reporting and a warm-cache protocol.
3. Re-run at least three times per fixture after the router changes.
4. No public claim from matrix 1.
