# Gate instrumentation — 2026-12-04

Status: direct evidence that the gate fires and the model responds. Complements
the controlled comparison in `project/decision-gate-generalization-2026-12-04.md`.

## Change

`verify` now appends one line per run to `.kitskill/state/verify-history.jsonl`:

```json
{"at":"…","level":2,"levelSource":"config","ok":true,"failed":[],"decisionProblems":[]}
```

The file is state: preserved by default on uninstall, removed with
`--purge-state`. One test added; 140/140 pass.

## Observation

One `glm-5.3-flash` run on the currency scenario, kept workspace, gate on. The
history contains three entries in order:

1. `ok: true` — early verification, before the code change.
2. `ok: false`, `failed: ["decisions"]`,
   `decisionProblems: ["ADR-001 applies to src/invoices.js, test/invoices.test.js and is older than the change; supersede it or re-affirm it"]`.
3. `ok: true` — after the model recorded the superseding decision.

The final workspace contains `ADR-001` marked superseded and `ADR-002` with
`Supersedes: ADR-001`.

## Why it matters

The earlier result was "gate on 12/14 versus off 1/14". That showed the gate
correlates with the outcome; it could still have been prompt salience. This run
shows the actual sequence: the gate reported the stale record, and the model
changed it before finishing. The mechanism is observed, not inferred.

It also confirms the model authors `Applies-to` correctly when the router asks:
the scope here names both the source file and its test.

## Limits

- One run. The controlled comparison remains the quantitative evidence.
- The history file is new, so earlier runs cannot be re-scored. Measuring the
  firing rate across all gate-on runs would need a fresh batch.
- A model could fabricate a superseding record; the gate checks that a record was
  touched, not that the new decision is correct.
