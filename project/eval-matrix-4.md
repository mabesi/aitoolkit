# Evaluation matrix 4 — bounded UI fixture

Date: 2026-11-25.
Model: `opencode-go/deepseek-v4.1-flash`.
Runtime: OpenCode 2.4.0, private standalone server per run.
Scope: bounded `ui-settings`, 3 baseline + 3 kit, 15-minute timeout.
Records: `project/measurements/eval-runs-matrix-4.jsonl`.

## Result

| Agent | Runs | Completed | Timeouts | Pass | Checks | Median input | Median output | Median tools |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 3 | 3 | 0 | 100% | 100% | 86,848 | 8,748 | 6 |
| kit | 3 | 3 | 0 | 100% | 100% | 137,102 | 15,498 | 17 |

All six runs exited with status 0. Every check passed:

- `DESIGN.md` exists;
- `Direction`, `Tokens`, and `States` headings are present;
- `settings.html` exists.

## Comparison with the open-ended fixture

| Agent | Matrix 3 (open-ended) | Matrix 4 (bounded) |
|---|---|---|
| baseline | 0/3 completed, checks 0/3 | **3/3 completed, checks 3/3** |
| kit | 0/3 completed, checks 3/3 | **3/3 completed, checks 3/3** |

Matrix 3 sessions were interrupted at 218–722 seconds while the agent kept
polishing. Matrix 4 runs completed in 113–772 seconds with 6–29 tool calls. The
difference is the **scope**, not the timeout.

## Findings

### 1. Bounded scope fixes UI non-termination

A task with an explicit deliverable and an explicit stop is completed. The
open-ended task was not. The router stop condition is not enough on its own; the
task must be bounded.

### 2. The kit still costs more on this task

The kit used 1.58× the baseline median input and ~2.8× the tool calls. Both
agents passed. This is not a savings result; it is a cost observation on a
single bounded UI task.

### 3. Bounded UI is now a valid fixture

The fixture tests contract compliance and a rendered page, not open-ended design
exploration. That is the right trade-off for a deterministic eval. Subjective
visual quality remains a human review concern.

## Next step

The fixture set is now stable enough for the full matrix:

- 8 fixtures × 2 agents × 1 run = 16-run coverage pass; or
- 8 × 2 × 3 = 48 runs for publishable distributions.

The first option is cheaper and catches gross failures; the second is needed
before any public number.

## Policy

No percentage from this matrix goes into the README, npm metadata, or release
notes.
