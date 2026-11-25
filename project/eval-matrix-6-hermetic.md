# Eval matrix 6 — hermetic first pass

**Date:** 2026-11-25.
**Status:** first pass. **8 runs, 7 completed, 1 timeout. No savings claim.**
**Records:** `project/measurements/eval-runs-hermetic-1.jsonl`.

## Method

- Model: `opencode-go/deepseek-v4.1-flash` on OpenCode 2.4.0.
- Hermetic config per run: temporary `XDG_CONFIG_HOME` with `skills: []` and
  `OPENCODE_DISABLE_CLAUDE_CODE=1`. No host skills or host instructions.
- Fixtures: `misleading-bug` (Direct/debug), `feature-discount` (Planned/coding),
  `high-impact-auth` (security), `ui-settings` (bounded UI).
- Arms: `baseline` (no kit) and `kit` (installed).
- One run per cell. Arm order alternated by fixture to reduce order bias.
- Timeout: 5 minutes per run.

## Behavior

| Fixture | Baseline | Kit | Boundary |
|---|---|---|---|
| `misleading-bug` | PASS | PASS | ok |
| `feature-discount` | PASS | PASS | ok |
| `high-impact-auth` | PASS | PASS | ok |
| `ui-settings` | PASS | **FAIL (timeout)** | ok |

The `ui-settings` kit run passed **all five checks** but the process did not exit
before the 5-minute timeout (`status: 143`, `timedOut: true`, 300,126 ms). It is a
timeout during finalization, not a check failure.

## Tokens

| Fixture | Baseline uncached | Kit uncached | Δ | Baseline total | Kit total | Δ | Baseline out | Kit out |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| `misleading-bug` | 6,667 | 8,925 | +33.9% | 66,571 | 88,669 | +33.2% | 584 | 834 |
| `feature-discount` | 6,724 | 11,702 | +74.0% | 58,436 | 147,766 | +152.9% | 1,122 | 1,996 |
| `high-impact-auth` | 5,764 | 8,414 | +46.0% | 39,556 | 58,334 | +47.5% | 520 | 780 |
| `ui-settings` | 24,760 | 58,655 | +136.9% | 97,464 | 207,903 | +113.3% | 9,236 | 16,642 |

## Tools and time

| Fixture | Baseline tools | Kit tools | Baseline ms | Kit ms |
|---|---:|---:|---:|---:|
| `misleading-bug` | 7 | 10 | 15,818 | 18,195 |
| `feature-discount` | 7 | 15 | 16,646 | 36,443 |
| `high-impact-auth` | 5 | 8 | 9,785 | 16,154 |
| `ui-settings` | 7 | 12 | 118,405 | 300,126 (timeout) |

## Aggregate

| Metric | Baseline median | Kit median | Δ median | Baseline mean | Kit mean |
|---|---:|---:|---:|---:|---:|
| Uncached input | 6,696 | 10,314 | **+54.0%** | 10,979 | 21,924 |
| Total input | 62,504 | 118,218 | **+89.1%** | 65,507 | 125,668 |
| Output | 853 | 1,415 | **+65.9%** | 2,866 | 5,063 |
| Tools | 7 | 11 | **+57.1%** | 7 | 11 |
| Duration (ms) | 16,232 | 27,319 | **+68.3%** | 40,164 | 92,730 |

## The UI timeout

The session export shows where the time went:

- Turn 4: **224.6 s**, 120,797 reasoning characters (**32,579 reasoning tokens**),
  one tool call. This is the design contract step.
- Turn 5: 61.5 s, **13,943 output tokens**, one tool call. This writes the page.
- Turns 6–7: the checks run and pass.
- The process is killed at 300 s, after the checks, before a clean exit.

This is a long design-reasoning block, not a repeated failure loop. A 5-minute
timeout is too tight for this behavior, but the cost is real: the kit spent 32.5k
reasoning tokens on the design step that the baseline did not spend.

## Findings

1. **Behavior is stable except for the UI timeout.** 7 of 8 runs completed; the
   UI kit run passed every check but did not exit in time.
2. **The kit is more expensive in every fixture.** With the host contamination
   removed, median uncached input is +54%, total input +89%, output +66%, tools
   +57%, and duration +68%. This is a behavioral cost, not a cache artifact.
3. **The boundary holds.** No third-party skill calls or reads in any run.
4. **No deterministic quality advantage was observed.** Both arms pass the same
   checks. The kit may produce a better design contract, but these checks do not
   measure that; the cost premium is measurable and the quality gain is not.
5. **The UI cost is concentrated in design reasoning.** The `ak-design` path
   produced a 224-second reasoning block. That is the first place to tune.

## Caveats

- One run per fixture and arm; no distribution or confidence interval.
- No provider pricing was recorded; tokens are not cost.
- Cache state was not explicitly warmed or controlled.
- The model is stochastic; a single timeout is not proof of non-termination.
- Matrix 1–5 used the contaminated host config and is not directly comparable.
- The aggregate duration includes the 300-second timeout and is therefore
  pessimistic; the other three kit runs were 18–36 s.

## Decision

- **Do not claim token savings.** The clean signal points the other way.
- **Do not scale to three repetitions yet.** First resolve the UI reasoning cost
  and the consistent premium; otherwise the 48-run matrix will reproduce the same
  result at higher cost.
- The product case must rest on quality, verification, and rework reduction, or
  the kit must become cheaper. The current checks cannot prove the quality side.

## Next

1. Rerun `ui-settings` kit with a 900-second timeout to confirm it terminates and
   to obtain a completed record.
2. Profile the 224-second design-reasoning step; add a reasoning/output budget or
   a stricter design stop condition in `ak-design`/router.
3. Evaluate a lite profile for Direct/Planned tasks, where the kit's ceremony is
   the cost driver.
4. Then repeat the matrix with three repetitions per cell.
