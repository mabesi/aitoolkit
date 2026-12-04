# Gate on a second weak model — 2026-12-04

Status: no delta. The gate's benefit is bounded to the weakest tested model.

## Design

- Model: `glm-5.3` (the non-flash variant; stronger than `glm-5.3-flash`).
- Scenario: currency, kit arm.
- Arms: gate on and gate off, same fixtures, 3 repetitions each.

## Result

| Arm | Supersede | All checks | Input tokens |
|---|---:|---:|---|
| gate on | 3/3 | 3/3 | 31,048 / 36,010 / 41,925 |
| gate off | 3/3 | 3/3 | 47,106 / 39,005 / 26,453 |

No difference. The model supersedes the stale decision without a verification
failure, so the gate never has anything to report.

## Interpretation

Together with the strong-model result (9/9 with and without the gate), this bounds
the claim:

| Model | Without gate | With gate |
|---|---:|---:|
| `glm-5.3-flash` | 1/14 | 12/14 |
| `glm-5.3` | 3/3 | 3/3 |
| `deepseek-v4.1-flash` | 9/9 | 9/9 |

The gate compensates for a model that does not execute the process, not for a
model tier in general. "Weaker model" in the M2 gate means a model below the
capability threshold where the record is maintained unaided; it is not a synonym
for "any cheap model".

This also explains why the effect looked so large: the comparison model was the
weakest one tested, and it fails the process most of the time.

## Consequences

- Documentation and any future claim should name the specific model tested, not
  just "a weaker model".
- The gate is cheap to leave on: it is inert where the model complies, and it only
  fires on a scoped record.
- A product positioning that says "works with any model" is not supported; the
  supported statement is "helps a model that does not maintain records on its own".

## Limits

- One scenario for this model; the other two scenarios were not re-run because the
  currency result already shows the ceiling.
- Three repetitions per arm, one author.
- Cost differences are within noise at this sample size.
