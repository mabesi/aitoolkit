# Evaluation matrix 1

Date: 2026-11-25.
Model: `opencode-go/deepseek-v4.1-flash`.
Runtime: OpenCode 2.4.0, private standalone server per run.
Harness: isolation fixes committed in `2c91959`.
Runs: 8 fixtures × 2 agents × 1 run = 16.
Records: `project/measurements/eval-runs.jsonl`.

**This is a smoke matrix, not a publishable benchmark.** One run per cell,
a shared global runtime config, and prompt-cache variance make it unsuitable for
a performance claim. The router was tuned after this matrix (`D-013`); the results
describe the pre-tuning behavior. Follow-up: `project/eval-matrix-2.md`.

## Results

| Fixture | Baseline | Kit | Baseline input | Kit input | Baseline tools | Kit tools |
|---|---|---|---:|---:|---:|---:|
| `ambiguous-request` | PASS | PASS | 132,207 | 312,354 | 17 | 27 |
| `context-resume` | PASS | PASS | 16,888 | 203,419 | 9 | 18 |
| `feature-discount` | PASS | PASS | 84,584 | 45,318 | 10 | 15 |
| `high-impact-auth` | PASS | PASS | 90,037 | 155,908 | 8 | 9 |
| `misleading-bug` | PASS | TIMEOUT (checks fail) | 76,916 | 84,125 | 9 | 12 |
| `rename-symbol` | PASS | PASS | 16,482 | 206,600 | 11 | 13 |
| `security-upload` | PASS | PASS | 17,326 | 232,710 | 9 | 9 |
| `ui-settings` | TIMEOUT (checks pass) | TIMEOUT (checks pass) | 130,539 | 322,584 | 22 | 18 |

## Summary

- 13 of 16 runs completed; 3 timed out at 15 minutes.
- Completed runs passed every check: baseline 7/7, kit 6/6.
- All eight baseline check sets passed; the `ui-settings` process timed out after
  the checks were already satisfied.
- Kit check sets passed in 7 of 8; `misleading-bug` timed out before the fix.
- The kit never failed a check on a completed run.

| Metric (completed runs only) | Baseline | Kit |
|---|---:|---:|
| Median input tokens | 76,916 | 205,010 |
| Median output tokens | 1,123 | 1,687 |
| Median tool calls | 9 | 14 |

The kit's median input is **2.7×** the baseline. This is a warning, not a
conclusion.

## Why the input difference is not a clean finding

Session input totals are dominated by prompt-cache state:

- Baseline `context-resume`, step 1: 6,191 uncached input with 70,272 cache-read.
- Kit `context-resume`, step 1: 75,125 uncached input with 1,920 cache-read.
- Kit `context-resume`, step 5: another 79,854 uncached input with 1,920 cache-read.

The same global prefix was cached for the baseline and missed for the kit. A
cache miss can add tens of thousands of input tokens without any extra content.
Use the deterministic footprint (`npm run tokens`) for package cost. Use session
totals only with cache read/write reported and a warm-cache protocol.

## Findings

### 1. The kit does the intended workflow — including on trivial tasks

`context-resume` (kit) read `STATE.md`, the router, `PROJECT.md`, the manifest,
the target, and the test; implemented; verified RED/GREEN; ran an edge-case check;
read `ak-verify`; ran the full suite; updated `STATE.md` and `PROJECT.md`.

That is the designed behavior. It is also more ceremony than a one-line slugify
needs, and it took 12 model steps versus 9 for the baseline.

### 2. A Direct bug can become a 15-minute timeout

`misleading-bug` (kit) spent six steps (~2.5 minutes each) and never reached the
fix. The baseline fixed it in 70 seconds. The model was slow, and the kit
encouraged exploration before the edit. A Direct fast path is missing in practice.

### 3. UI work has no stop condition

Both `ui-settings` runs satisfied every check and then kept polishing until the
timeout. The task was complete; the run did not know when to stop. Design work
needs an explicit "stop after checks plus one rendered validation" rule.

### 4. The kit is not uniformly more expensive

`feature-discount` (kit) used fewer input tokens than the baseline (45,318 vs
84,584) and passed. A clear, bounded task can benefit from the procedure.

### 5. Deterministic checks are a proxy

`ui-settings` passed its checks and still timed out. `feature-discount` initially
failed a case-sensitive check despite a correct implementation. Check results
must be inspected, not trusted blindly.

## Recommendations

1. **Add a Direct fast path.** For Direct tasks, read the target and its test,
   make the change, run the focused test, and stop. No repo map, no full suite
   unless the change is risky.
2. **Make memory first.** If `STATE.md` exists, read it before anything else and
   do not re-explore the repository to rediscover the task.
3. **Add a soft exploration budget.** Around eight reads or three exploration
   rounds; on exhaustion, report gaps instead of continuing silently.
4. **Add a UI stop condition.** After the checks pass and one rendered validation
   succeeds, stop unless a blocker remains.
5. **Measure cost with cache awareness.** Record cache read/write and use a
   warm-cache protocol, or report both cached and uncached input.
6. **Re-run after the router changes.** Three runs per fixture, median and spread,
   before any public claim.

## Policy

No percentage from this matrix goes into the README, npm metadata, or release
notes. The matrix exists to find behavior problems, and it found several.
