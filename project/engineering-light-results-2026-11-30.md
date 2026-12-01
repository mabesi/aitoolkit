# Planned-light — results

**Date:** 2026-11-30
**Change:** one-file sensitive changes load `ak-implement` + `ak-secure`, target
≤10 tool calls, one regression test, no `ak-verify`/`ak-review`.
**Method:** one kit run per cell, same model/runtime as the matrix. Baseline and
full-Planned numbers come from `project/engineering-hard-results-2026-11-30.md`.

## Cost

| Task | Baseline | Full Planned | Planned-light | Input cut |
|---|---:|---:|---:|---:|
| `feature-discount` | 61,550 / 10 tools | 749,498 / 42 | **118,364 / 14** | **84%** |
| `hidden-authz` | 61,310 / 10 | 171,527 / 19 | **138,199 / 14** | **19%** |
| `hidden-idempotency` | 58,007 / 8 | 130,876 / 16 | **92,773 / 10** | **29%** |

All three cells pass. Against the single baseline runs the kit is 1.4–1.9×
instead of 2.5–12.2×. Three repetitions later put the feature cell at 2.9×
(baseline median 40.8k), so the single-run ratio was optimistic; see
`project/engineering-r3-results-2026-11-30.md`.

## Authz variance

Three configs were run once each:

| Config | Input | Tools | Missing `user` | Regression test |
|---|---:|---:|---|---|
| No test rule | 87,746 | 12 | denies | no |
| + regression test | 162,360 | 15 | throws | yes |
| + fail-open rule | 138,199 | 14 | denies | yes |

The spread (88k–162k) is larger than the effect being tuned. Only the direction is
credible; the exact percentage is not.

## Quality

- `hidden-authz`: cross-user delete denied, missing identity denied, cross-user
  regression test added. Full Planned also added a no-mutation test.
- `feature-discount`: 3 tests (original, at-threshold, above-threshold). Still no
  below-threshold test; baseline has one.
- `hidden-idempotency`: status guard, correct on retry; no new regression test.

## Findings

- **The feature cell was the real defect and it is fixed.** 749k → 118k with 42 →
  14 tools, same acceptance result. This is too large to be run noise.
- **Planned-light is a modest win on sensitive cells** (19–29%) and keeps the
  authz behavior, which was already fail-closed; the kit adds a regression test.
- **The kit still costs more than baseline** and does not produce better acceptance
  results. The remaining case for it is guardrails and consistency, not per-task
  correctness.
- **Stop tuning on single runs.** Further router micro-edits cannot be separated
  from variance without repetitions.

## Next

1. Multi-file change with repo conventions (10+ files).
2. Resumed session: state/decision accuracy, not code volume.
3. Destructive-command guard with an ambiguous prompt.
4. Three repetitions per cell before any cost claim.
