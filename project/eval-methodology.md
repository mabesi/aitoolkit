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

## Matrix 2 findings (2026-11-25)

Full table: `project/eval-matrix-2.md`.

- 30 runs, 5 fixtures × 2 agents × 3 repetitions, separate record file.
- The Direct fast path worked: `misleading-bug` went from a 15-minute timeout to
  3/3 completed and passing.
- UI remains the failure mode: baseline 3/3 timeouts, kit 2/3 timeouts. The one
  completed kit run used 54 tool calls and 149,548 median input tokens.
- Two failures were check bugs, not model failures: the baseline used
  `## Visual language` instead of `## Direction`, and the kit used the correct
  escaped `image\/` regex. Both checks were relaxed.
- Kit input remained higher than baseline in four of five fixtures. Cache
  variance explains part of the gap, not all of it. No savings claim.
- Completed behavior: baseline 12/12, kit 12/13 (the single failure was the
  upload check bug).

Next: stricter UI scope or step budget, re-run `security-upload` with the fixed
check, then the full eight-fixture matrix with three repetitions.

## Matrix 3 findings (2026-11-25)

Full table: `project/eval-matrix-3.md`.

- 6 runs of `ui-settings`, 30-minute timeout, 3 per agent.
- Zero completed runs. Five ended with status 143 and one with status 1; all had
  `outcome: interrupted` at 218–722 seconds, well below the timeout.
- The agent was not stuck; it kept polishing (mobile nav wrap, pixel probe, digest
  default). The router stop condition did not terminate the work.
- Baseline check failures were heading rigidity (`Character`, `Visual direction`)
  or incomplete writes; kit checks passed 3/3.
- Conclusion: open-ended UI is a non-termination problem, not a timeout problem.
  The fixture is now bounded to `DESIGN.md` (Direction/Tokens/States) plus
  `settings.html`, no browser and no extra files. A 6-run re-test is pending.

## Matrix 4 findings (2026-11-25)

Full table: `project/eval-matrix-4.md`.

- Bounded `ui-settings`: 6/6 completed, zero timeouts, all checks passing.
- The open-ended version: 0/6 completed. The difference is scope, not timeout.
- Kit used 1.58× the baseline median input and ~2.8× the tools on this task.
  Both passed; no savings claim.
- A bounded task with an explicit deliverable and stop is now the eval pattern for
  UI. Open-ended polish is out of scope for deterministic evaluation.
