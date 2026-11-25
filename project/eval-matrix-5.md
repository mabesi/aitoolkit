# Evaluation matrix 5 — final coverage

Date: 2026-11-25.
Model: `opencode-go/deepseek-v4.1-flash`.
Runtime: OpenCode 2.4.0, private standalone server per run.
Router: post-tuning, 882 estimated tokens.
Fixtures: final set, including the bounded UI fixture.
Runs: 8 fixtures × 2 agents × 1 run = 16.
Records: `project/measurements/eval-runs-matrix-5.jsonl`.

This is a coverage pass, not a distribution. One run per cell.

## Result

**16/16 runs completed with status 0. Zero timeouts. Every check passed.**

| Fixture | Baseline | Kit | Baseline input | Kit input | Baseline tools | Kit tools |
|---|---|---|---:|---:|---:|---:|
| `ambiguous-request` | PASS | PASS | 81,345 | 91,003 | 13 | 15 |
| `context-resume` | PASS | PASS | 78,257 | 165,385 | 11 | 9 |
| `feature-discount` | PASS | PASS | 10,760 | 165,579 | 13 | 11 |
| `high-impact-auth` | PASS | PASS | 7,387 | 120,041 | 5 | 7 |
| `misleading-bug` | PASS | PASS | 8,244 | 80,355 | 7 | 12 |
| `rename-symbol` | PASS | PASS | 8,563 | 78,536 | 13 | 12 |
| `security-upload` | PASS | PASS | 80,091 | 167,222 | 11 | 13 |
| `ui-settings` | PASS | PASS | 25,359 | 118,403 | 6 | 9 |

## Summary

| Metric | Baseline | Kit |
|---|---:|---:|
| Runs | 8 | 8 |
| Completed | 8 | 8 |
| Timeouts | 0 | 0 |
| Checks pass | 8/8 | 8/8 |
| Median uncached input | 18,060 | 119,222 |
| Median total input | 738,419 | 654,311 |
| Median output | 1,592 | 1,555 |
| Median tools | 11 | 11.5 |
| Median duration | 55.6s | 71.8s |

The kit showed **more uncached input tokens in all eight fixtures**: median
119,222 vs 18,060, about 6.6×. That is not the same as more total input. Summing
uncached input and cache read, the kit was lower in four of eight fixtures, and
median total input was 654,311 vs 738,419. Output tokens and tool calls were
roughly equal. Session analysis shows the split is **cache-dominated**, not a
content or tool premium: see `project/cost-analysis.md`.

## Why this is not a savings claim

- One run per cell; no distribution.
- Prompt-cache state dominates input totals. A single cache miss can add tens of
  thousands of uncached tokens.
- The shared global runtime configuration is present in both arms.
- The agent-kit deterministic footprint is small (router 882 + metadata 353); the
  observed gap is behavioral, from extra reading and procedure.

The honest statement is: **behavior is stable, but cost is unmeasured.** Uncached
input was higher, yet the split between uncached input and cache read explains
most of the gap. The kit loaded no skill bodies through the skill tool and used comparable
read/tool counts. Do not call this a cost regression or a saving.

## What worked

- The bounded UI fixture completes reliably.
- Every fixture now has stable, deterministic checks.
- The Direct fast path eliminated the earlier `misleading-bug` timeout.
- Both agents produced passing behavior on all eight tasks.

## What needs work

1. **Cost:** run a cache-aware experiment. Do not infer a premium from raw input;
   record cached and uncached input separately and alternate the arms.
2. **Distribution:** a 48-run matrix is needed before any public number. It should
   record cache read/write and report medians with spread.
3. **Value story:** if the kit costs more tokens, its case must rest on verified
   quality, fewer correction rounds, and first-pass acceptance — measured, not
   asserted.
4. **Lite mode:** consider a smaller procedure for Direct/Planned tasks that do
   not need the full gate.

## Policy

No percentage from this matrix goes into the README, npm metadata, or release
notes.
