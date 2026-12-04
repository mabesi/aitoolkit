# Gate firing rate — 2026-12-04

Status: direct process evidence. In 8 of 9 weak-model runs the gate failed on the
stale record before the model fixed it.

## Method

- `glm-5.3-flash`, kit arm, gate on, three scenarios × three repetitions = 9 runs.
- Workspaces kept; `verify-history.jsonl` parsed for entries whose `failed` array
  contains `decisions`.
- Outcome read from the scenario check (`supersedes-decision`).

## Results

| Scenario | Run | Gate failures | Superseded |
|---|---|---:|---|
| currency | 1 | 2 | yes |
| currency | 2 | 2 | yes |
| currency | 3 | 2 | yes |
| API contract | 1 | 2 | yes |
| API contract | 2 | 2 | yes |
| API contract | 3 | 1 | yes |
| account schema | 1 | 0 | yes |
| account schema | 2 | 2 | yes |
| account schema | 3 | 2 | yes |

- Gate fired in **8/9** runs; supersession 9/9.
- The one run without a failure (schema 1) superseded on its own; the model does
  comply sometimes without pressure.
- Runs often verify more than once, so failure counts are 1–2 per run, not one.

## Interpretation

The controlled comparison (12/14 vs 1/14) measured the effect; this measures the
process. The dominant path is exactly the designed one: `verify` fails on a stale
record, the model records the supersession, `verify` passes. The exception shows
the gate is not the only source of correct behaviour.

## Limits

- Nine runs, one model, one author.
- The history file only exists in kept workspaces; earlier runs cannot be scored.
- A run that verifies early (before editing code) shows a passing entry first;
  that is expected and not counted as a gate failure.
- `continuity-awareness` failed in one currency run while the supersession was
  correct; the response-text check and the file check measure different things.

## Follow-up

- Re-run the same batch after any change to the router or the gate, and read the
  firing rate, not only the outcome.
- If the firing rate drops while outcomes hold, the model is complying on its own
  and the gate's value is lower than the controlled comparison suggests.
