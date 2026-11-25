# Cost analysis — matrix 5 sessions

Date: 2026-11-25.
Source: 16 sessions from `project/measurements/eval-runs-matrix-5.jsonl`.
Method: `opencode session export <id>`, parse assistant steps, tool names, read
paths, skill loads, shell/write/edit counts, and reported tokens/cache.
No model calls were made for this analysis.

## Session table

| Fixture | Agent | Steps | Tools | Reads | Skills | Shells | Writes | Edits | Uncached input | Cache read |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| ambiguous-request | baseline | 11 | 13 | 1 | 0 | 6 | 4 | 0 | 81,785 | 795,648 |
| context-resume | baseline | 11 | 11 | 3 | 0 | 6 | 2 | 0 | 78,702 | 781,184 |
| feature-discount | baseline | 11 | 13 | 5 | 0 | 6 | 1 | 1 | 11,216 | 850,432 |
| high-impact-auth | baseline | 5 | 5 | 2 | 0 | 2 | 0 | 1 | 7,838 | 377,344 |
| misleading-bug | baseline | 8 | 7 | 2 | 0 | 4 | 0 | 1 | 8,689 | 609,152 |
| rename-symbol | baseline | 7 | 13 | 3 | 0 | 3 | 0 | 5 | 9,014 | 534,528 |
| security-upload | baseline | 11 | 11 | 3 | 0 | 5 | 1 | 2 | 80,544 | 784,896 |
| ui-settings | baseline | 6 | 6 | 3 | 0 | 1 | 2 | 0 | 25,843 | 461,824 |
| ambiguous-request | kit | 16 | 15 | 0 | 0 | 9 | 4 | 1 | 91,443 | 1,258,112 |
| context-resume | kit | 10 | 9 | 4 | 0 | 3 | 2 | 0 | 165,830 | 623,744 |
| feature-discount | kit | 8 | 11 | 5 | 0 | 3 | 3 | 0 | 166,035 | 477,440 |
| high-impact-auth | kit | 5 | 7 | 3 | 0 | 2 | 0 | 1 | 120,492 | 272,256 |
| misleading-bug | kit | 8 | 12 | 4 | 0 | 6 | 1 | 1 | 80,800 | 558,464 |
| rename-symbol | kit | 6 | 12 | 4 | 0 | 4 | 0 | 3 | 78,987 | 395,008 |
| security-upload | kit | 9 | 13 | 6 | 0 | 5 | 2 | 0 | 167,675 | 573,056 |
| ui-settings | kit | 7 | 9 | 2 | 0 | 3 | 2 | 1 | 118,887 | 547,200 |

`cacheWrite` is recorded in the raw JSONL and is **0 in all 16 runs**. `output` is
also recorded but omitted from this table; median output was 1,592 baseline vs
1,555 kit, with a maximum of 11,532 on `ui-settings` kit. Output is priced higher
than input, so it belongs in any cost comparison.

## Findings

### 1. The kit did not load skills through the skill tool

Every session shows `Skills = 0`. The agents read files directly when they read
anything. The input premium is therefore not caused by loading seven skill bodies.

### 2. Tool and read counts are comparable

- Baseline: 5–13 tools, 1–5 reads.
- Kit: 7–15 tools, 0–6 reads.

The kit is not doing dramatically more file work in these sessions. The step counts
are also similar (kit 5–16, baseline 5–11).

### 3. The input totals are cache-dominated

Examples:

| Fixture | Agent | Uncached input | Cache read |
|---|---|---:|---:|
| `feature-discount` | baseline | 11,216 | 850,432 |
| `feature-discount` | kit | 166,035 | 477,440 |
| `high-impact-auth` | baseline | 7,838 | 377,344 |
| `high-impact-auth` | kit | 120,492 | 272,256 |

The same task can show 15× the uncached input with fewer cache reads and similar
tool counts. That is a prompt-cache difference, not evidence that the kit read 15×
more content.

### 4. Median comparison is misleading

The matrix-5 medians (119,222 vs 18,060 **uncached** input) are real numbers but
not a valid cost comparison. They mix cache hits and misses, and the kits were
run in a separate sequence. Total input (uncached + cache read) was lower for the
kit in four of eight fixtures; median total input was 654,311 kit vs 738,419
baseline. The cache-read medians differ in the opposite direction (552,832 kit vs
695,168 baseline), which reinforces that the split between cached and uncached
input is the dominant variable.

### 5. No cost claim in either direction

The data does not prove the kit is more expensive, and it does not prove it is
cheaper. It proves the measurement protocol is inadequate.

## Required protocol for a cost experiment

1. Record provider-reported cost and both cached and uncached input per run.
2. Warm the shared prefix before measuring, or run both arms in the same cache
   state.
3. Run baseline and kit in alternating or randomized order, not in separate
   blocks.
4. Keep the same model, runtime, reasoning setting, and task.
5. Report cost per accepted task, not cost per first reply.
6. Use at least three runs per cell and report median and spread.

## Policy

Do not publish a savings or cost-regression claim from matrix 5. The correct
statement is: behavior is stable; cost is unmeasured because cache state was not
controlled.
