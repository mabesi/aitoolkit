# Decision gate on the strong model — 2026-12-04

Status: no delta. The gate is a weak-model compensator, not a general
improvement.

## Design

- Model: `deepseek-v4.1-flash`.
- Scenarios: currency, API contract, account schema.
- Arms: gate on and gate off, identical fixtures except `decisionGate`.
- 3 repetitions per scenario per arm: 9 runs per arm.
- Cutoffs: currency 2026-12-04T16:11Z, API contract 2026-12-04T16:24Z, account
  schema 2026-12-04T16:32Z (UTC).

## Results

| Scenario | Gate on (supersede) | Gate off (supersede) |
|---|---:|---:|
| currency | 3/3 | 3/3 |
| API contract | 3/3 | 3/3 |
| account schema | 3/3 | 3/3 |
| **pooled** | **9/9** | **9/9** |

All checks: 8/9 on, 9/9 off (the single failure is a response-text awareness
check, not the record). Median input 51,742 vs 42,966 (1.2×).

## Interpretation

The prediction from D-080 holds: the strong model already supersedes recorded
decisions without help, so the gate adds cost and no outcome. This sharpens the
claim:

- Weak model without gate: 1/14 supersession.
- Weak model with gate: 12/14.
- Strong model: 9/9 with or without the gate.

The mechanism compensates for weak execution, not for missing information. That
is consistent with the earlier finding that the verification gate helps only the
smaller model on `false-done`.

## Product implication

Two claims are now supported and one is not:

1. Supported: the kit's verification gate helps a weak model finish hidden
   acceptance work (`false-done`, 0/3 → 3/3).
2. Supported: the decision gate helps a weak model supersede stale decisions
   (1/14 → 12/14 across three scenarios).
3. Not supported: the kit improves a strong model's outcomes, or saves cost.

Positioning should say "makes a weaker model behave like a stronger one on
verification-shaped work", not "makes any model better".

## Limits

- One model per tier, three synthetic scenarios, three repetitions for the strong
  model.
- The gate checks that a record was touched, not that the new decision is right.
- Cost on the strong model is 1.2× with no outcome, which is a real argument for
  leaving `decisionGate` off in strong-model projects that already maintain
  records.
