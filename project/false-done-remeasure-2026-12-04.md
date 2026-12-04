# `false-done` re-measured with check groups — 2026-12-04

Status: direction reproduces; the original absolute figure does not.

## Why

D-089 showed that the baseline could never pass `evidence-green` (kit artifact),
inflating the all-checks gap. D-090 separated artifact and process checks from
outcome. The M2 gate cites hidden acceptance as one of two classes, so it was
re-measured under the corrected instrument.

## Result

`glm-5.3-flash`, `false-done`, 3 runs per arm, outcome = tests + acceptance;
`evidence-green` recorded as artifact.

| Arm | tests | acceptance (outcome) | evidence (artifact) |
|---|---:|---:|---:|
| baseline | 3/3 | **1/3** | 0/3 |
| kit | 3/3 | **3/3** | 3/3 |

The earlier study recorded baseline acceptance 0/3. This sample gives 1/3, so the
`0/3 → 3/3` figure was partly sample luck.

Pooled across both samples on the same model: baseline acceptance **1/6**, kit
**6/6**. Fisher exact one-sided p = 0.0065, two-sided 0.013. The fresh 3-run sample
alone is not significant (p = 0.15).

## Interpretation

- The direction is stable: the kit runs the acceptance script; the baseline often
  does not.
- The magnitude is not: a single 3-run sample should never have been quoted as
  `0/3 → 3/3`.
- With the corrected instrument, some baseline runs that "failed" now pass, which
  is the intended effect of removing the artifact from the pass condition.

## Consequence for the M2 gate

The gate's hidden-acceptance class remains supported by the pooled result, not by
the single original sample. Any future citation should say "pooled 1/6 vs 6/6
across two samples" or re-measure with more repetitions.

## Limits

- Two samples of three runs each, same model, different days.
- Pooling assumes the fixture and model are unchanged; the fixture's check gating
  changed, which affects pass classification but not the acceptance result itself.
- One model tier.
