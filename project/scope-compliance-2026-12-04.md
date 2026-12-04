# Scope compliance and the missing-scope hint — 2026-12-04

Status: the gate depends on an authored scope, and the model does not always write
one. A hint was added; the first sample is too small to attribute an effect.

## Observation

Three gate-on runs on `glm-5.3-flash`, currency, inspecting
`.kitskill/memory/decisions`:

| Run | Records | With `Applies-to` | Outcome |
|---|---:|---:|---|
| 1 | 2 | 1 | pass |
| 2 | 2 | 2 | pass |
| 3 | 1 | 0 | fail (no supersession) |

Five records across three runs, three scoped. An unscoped record is invisible to
the freshness gate: the mechanism requires the model to declare what the decision
governs.

## Change

`kitskill decision new` without `--applies-to` now prints:

```
Note: no --applies-to; the decision gate will not check this record.
Add `--applies-to "src/**"` if it constrains code.
```

Same message from the vendored `decisions.mjs`.

## Sample after the change

Three further runs: supersession 3/3, and 5/5 records scoped.

This is encouraging but **not attributable**: three runs per side, ordinary model
variance, and the earlier failing run also stopped short of superseding, so it was
a broader compliance failure than a missing flag.

## What would settle it

Ten runs, counting scope presence and supersession separately, with and without
the hint. Until then the hint is a low-cost nudge, not a measured fix.

## Limits

- Six runs total, one model, one scenario.
- Scope presence was read from file contents, not from the tool output.
- A model can comply and still write a useless glob; only the path matching would
  reveal that, and it was not audited here.
