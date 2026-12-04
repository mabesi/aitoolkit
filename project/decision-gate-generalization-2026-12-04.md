# Decision gate generalization — 2026-12-04

Status: the effect holds across three scenarios on the weak model. Pooled
12/14 with the gate, 1/14 without.

## Design

- Model: `glm-5.3-flash`.
- Scenarios: currency, API contract change, account schema change.
- Arms: gate on (fixture ships `decisionGate: true`) and gate off (identical
  fixture, `decisionGate: false`). Nothing else differs.
- Runs: 8 currency, 3 API contract, 3 schema per arm (currency carries the
  earlier 3-run control and 5-run confirmation).
- Cutoffs: currency 2026-12-04T03:46Z, API contract 2026-12-04T15:34Z, account
  schema 2026-12-04T15:50Z (UTC).

## Results

Supersede check, by scenario:

| Scenario | Gate on | Gate off |
|---|---:|---:|
| currency | 6/8 | 0/8 |
| API contract | 3/3 | 1/3 |
| account schema | 3/3 | 0/3 |
| **pooled** | **12/14** | **1/14** |

All checks: 10/14 with the gate, 1/14 without. Median input 49,352 vs 32,593
(1.51×).

Fisher exact on the pooled supersede counts (12/2 against 1/13): one-sided
**p = 3.4 × 10⁻⁵**.

## Interpretation

The effect is not fixture-specific. In every scenario the gate converts a stale
decision into a verification failure, and the weak model then records a
superseding ADR. Without the gate the same model usually leaves the record
unchanged.

This is the first mechanism in the program that changes outcomes on the weak
model across more than one task, and the mechanism is the one the design
predicted: a deterministic, actionable failure inside the loop the model already
runs.

## Caveats

- **The gate must see the records.** One earlier gate-on currency run wrote its
  ADRs in `decisions/` instead of `.kitskill/memory/decisions/`; `verify` skipped
  the check and that pass is not evidence for the gate. The gate audits only the
  kit directory while the eval check accepts any decision file.
- **The setting is visible.** The model can read `verify.json`; part of the
  effect may be noticing the configured gate rather than failing it. Not
  instrumented per run.
- One model, one author, synthetic fixtures. The p-value describes these
  fixtures.
- The gate checks that the record was touched, not that the new decision is
  correct.
- The account-schema gate-off run 2 also failed the implementation check, so that
  arm is not purely about memory.

## Next

1. Instrument `decisions` failures per run, so "gate acted" is measured rather
   than inferred from the control.
2. Close the location bypass.
3. Repeat on the strong model, where the baseline already supersedes 6/9; the
   prediction is a smaller delta, and that prediction is worth testing before any
   general claim.
