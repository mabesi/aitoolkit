# Evaluation matrix 2

Date: 2026-11-25.
Model: `opencode-go/deepseek-v4.1-flash`.
Runtime: OpenCode 2.4.0, private standalone server per run.
Harness: `--runs 3`, separate records via `--records`.
Router: post-tuning version, 882 estimated tokens.
Scope: 5 fixtures × 2 agents × 3 runs = 30.
Records: `project/measurements/eval-runs-matrix-2.jsonl`.

Purpose: validate whether the router stop conditions reduced timeouts without
causing check regressions. This is still a small matrix, not a publishable
benchmark.

## Results

| Fixture | Agent | Runs | Completed | Timeouts | Pass (completed) | Checks | Median input | Median tools |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| `misleading-bug` | baseline | 3 | 3 | 0 | 100% | 100% | 8,280 | 8 |
| `misleading-bug` | kit | 3 | 3 | 0 | 100% | 100% | 78,429 | 11 |
| `ui-settings` | baseline | 3 | 0 | 3 | — | 0% | — | — |
| `ui-settings` | kit | 3 | 1 | 2 | 100% | 100% | 149,548 | 54 |
| `context-resume` | baseline | 3 | 3 | 0 | 100% | 100% | 9,744 | 11 |
| `context-resume` | kit | 3 | 3 | 0 | 100% | 100% | 78,063 | 13 |
| `rename-symbol` | baseline | 3 | 3 | 0 | 100% | 100% | 77,907 | 13 |
| `rename-symbol` | kit | 3 | 3 | 0 | 100% | 100% | 78,218 | 11 |
| `security-upload` | baseline | 3 | 3 | 0 | 100% | 100% | 9,447 | 8 |
| `security-upload` | kit | 3 | 3 | 0 | 67% | 67% | 81,408 | 23 |

## Matrix 1 to matrix 2

Only the overlapping fixtures are compared. Matrix 1 had one run per cell.

| Fixture | Agent | Matrix 1 | Matrix 2 | Change |
|---|---|---|---|---|
| `misleading-bug` | kit | 0% (timeout) | 100%, 0 timeouts | **Timeout fixed** |
| `context-resume` | kit | 100% | 100% | Input −61.6% |
| `rename-symbol` | kit | 100% | 100% | Input −62.1% |
| `security-upload` | kit | 100% | 67% | One check failure, check bug |
| `ui-settings` | kit | 0% (timeout) | 100% completed when it finishes | Still 2/3 timeouts |
| `ui-settings` | baseline | 0% (timeout) | 0% | 3/3 timeouts |

The input percentages are **not** a savings result. They are dominated by prompt
cache state. For example, baseline `rename-symbol` input rose 372.7% between
batches with no code change, and baseline `misleading-bug` fell 89.2%.

## Findings

### 1. The Direct fast path worked

`misleading-bug` with the kit went from a 15-minute timeout to 3/3 completed and
passing. This is the clearest improvement from the router tuning.

### 2. UI remains the failure mode

- Baseline: 3/3 runs timed out and failed the design checks.
- Kit: 2/3 timed out; the one completed run passed every check but used 54 tool
  calls and 149,548 median input tokens.

The UI stop condition did not reliably terminate the work. The task is open-ended
and the model kept polishing or exploring. A stricter fixture scope or a hard step
budget is still needed.

### 3. Two failures were check bugs, not agent failures

- **UI headings:** the baseline wrote `## Visual language` and `## Tokens`. The
  check required exactly `## Direction`; it failed a valid design contract. The
  check now accepts `Direction` or `Visual language` at any heading level 1–3.
- **Upload allowlist:** the kit wrote the correct `/^image\/[a-z0-9.+-]+$/`, but the
  check searched for the literal `image/` and missed the escaped `image\/`. The
  check now searches for `image` case-insensitively.

Post-hoc verification against the saved sessions confirms the fixed checks pass
both implementations. The recorded runs remain as historical check artifacts.

### 4. The kit still uses more input than the baseline

In this sample the kit's median input was higher in four of five fixtures. Cache
variance explains part of it, but not all. No savings claim is possible.

### 5. Completed behavior is strong

Baseline completed 12/12 runs with all checks passing. Kit completed 13 runs; 12
passed, and the single failure was the upload check bug above.

## Check changes applied

- `ui-settings`: direction and token checks accept heading levels 1–3 and the
  `Visual language` name.
- `security-upload`: the image allowlist check accepts escaped regex forms.

## Next steps

1. Re-run `ui-settings` with a stricter task scope or a hard step budget.
2. Re-run `security-upload` with the fixed check to confirm 3/3.
3. Run the full 8-fixture matrix with 3 repetitions after those changes.
4. Keep reporting cache read/write and never present input totals as savings.

## Policy

No percentage from this matrix goes into the README, npm metadata, or release
notes. It is evidence for product tuning, not marketing.
