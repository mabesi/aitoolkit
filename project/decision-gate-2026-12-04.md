# Decision freshness gate — 2026-12-04

Status: implemented, opt-in, and **ineffective for the motivating case**. The gate
never fired in the re-test.

## Change under test

`verify` gained an opt-in rule (`"decisionGate": true`): when a changed path
matches `api`, `apis`, `contract`, `schema`, `migrations`, or `openapi` and the
newest decision record is older (mtime) than that file, the `decisions` check
fails with "decision record is older than the change".

The rule is off by default: path matching is a proxy, and this experiment shows
both failure directions.

## Prediction

From D-076 option 1: a diff-based requirement would stop the weak model from
leaving a stale decision, because `verify` fails until a record is added or
superseded.

## Test

`glm-5.3-flash`, currency scenario, kit arm, 3 repetitions, cutoff
2026-12-04T03:29:24Z. Baseline stays 3/3 from the semantic run.

**Result: 1/3, up from 0/3 — but not because of the gate.**

Inspection of the kept workspaces:

- All three runs show `decisions PASS` in `.kitskill/state/VERIFICATION.md`; the
  rule never triggered.
- The scenario edits `src/invoices.js`, which does not match the path set.
- The one passing run created `ADR-002` and marked `ADR-001` superseded on its
  own — ordinary model variance, not a gate response.
- A failing run still passed `verify` with a stale `ADR-001`.

## What this establishes

- Reference enforcement (D-076) and path-based freshness (this experiment) are
  both blind to semantic staleness: "this change invalidates that decision" is
  not derivable from a filename.
- Widening the path set trades false negatives for false positives; it cannot
  converge without a link between a decision and the code it constrains.
- Shipping the rule enabled by default would have added noise to unrelated
  `api/` edits without fixing the observed failure.

## Design that would close the gap

Give the record an explicit scope and check that scope:

1. `kitskill decision new "<title>" --applies-to "src/invoices/**,api/**"` records
   the globs in the ADR.
2. `verify` fails when a changed file matches an accepted decision's `applies_to`
   and that record was not added or superseded in the same change.
3. Records without `applies_to` stay advisory.

This is deterministic and model-independent, but the scope must be authored
correctly; a weak model can write a useless glob. It is a proposal, not built.

## Limits

- Three runs, one scenario, one model.
- mtime comparison assumes edits happen after the record; clock skew or copied
  trees could invert it.
- The path set was chosen before seeing the failure; it was not tuned to it.

## Decision

Keep the rule opt-in and documented as a proxy. Do not claim it enforces
decision revision.
