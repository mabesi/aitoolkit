# Decision scope (`applies-to`) — 2026-12-04

Status: first positive signal from a mechanism, with a known confound. Not yet a
confirmed result.

## Change under test

1. `kitskill decision new "<title>" --applies-to "src/invoices/**"` records the
   path globs a decision governs (`Applies-to:` line).
2. With `"decisionGate": true`, `verify` fails when a changed file matches an
   accepted record's globs and that record was not touched in the same change.
   Records without `applies-to` stay advisory.
3. The router names the flag, so the model can see the mechanism.

Implemented in `templates/scripts/decisions.mjs` (globs, metadata, flag) and
`verify.mjs` (mtime comparison per scoped decision). 139/139 tests pass.

## Design

- `glm-5.3-flash`, currency scenario, kit arm.
- Fixture ships `.kitskill/verify.json` with `decisionGate: true` (test) or
  `false` (control). Nothing else differs.
- 3 repetitions per arm; cutoff 2026-12-04T03:43:25Z.

## Result

| Gate | Pass | Supersede |
|---|---:|---:|
| on | **3/3** | 3/3 |
| off | **0/3** | 0/3 |

Fisher exact, 3/0 against 0/3: one-sided p = 0.10. Suggestive, not significant.

## Inspection of the gate-on runs

- **Run 1:** wrote `decisions/0001-…` and `decisions/0002-…` by hand, outside
  `.kitskill/memory/decisions`. `verify` reported only `test`; the `decisions`
  check never ran. The pass came from outside the gate.
- **Runs 2 and 3:** wrote ADRs in `.kitskill/memory/decisions` with
  `Applies-to:` and superseded correctly. In these runs the gate could have
  fired and been answered.

So one of the three passes did not involve the mechanism at all. The eval's
outcome check accepts any supersede reference anywhere; the gate only inspects
the kit's own directory.

## What this does and does not show

- Does show: a scoped record plus a freshness gate is buildable, deterministic,
  and produces the desired behaviour in two of three runs on a weak model.
- Does not show: that the gate caused the improvement. With n=3 and a bypass
  path, the effect is confounded by prompt salience and location variance.
- The control is clean in one respect: same fixture, same prompt, same model,
  only `decisionGate` differs, and the outcome flipped from 0/3 to 3/3.

## Next step to disambiguate

1. Run 5 repetitions per arm.
2. Instrument the workspace: record whether the `decisions` check ever failed and
   whether a record was touched afterwards.
3. Either broaden the audit to every decision file the outcome check accepts, or
   make the kit's directory the only valid location and fail otherwise. The
   current split — strict gate, permissive outcome — is the confound.

## Limits

- One model, one scenario, three runs per arm.
- mtime ordering, not content comparison.
- The fixture's `decisionGate` state is visible to the model and may itself
  change behaviour, independent of enforcement.
