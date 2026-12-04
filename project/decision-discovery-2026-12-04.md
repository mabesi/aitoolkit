# Decision discovery across directories — 2026-12-04

Status: shipped. Closes the bypass observed in the gate experiment.

## Problem

The gate audited only `.kitskill/memory/decisions`. In one gate-on run the model
wrote `decisions/0001-…` by hand; `verify` never ran the `decisions` check and the
run passed without enforcement. A model could leave the gate blind by choosing a
different, equally reasonable directory.

## Change

`listDecisions` now reads five locations:

1. `.kitskill/memory/decisions` (canonical)
2. `decisions/`
3. `docs/decisions/`
4. `docs/adr/`
5. `adr/`

Files are recognised by `ADR-001-…` or `0001-…`, so an existing ADR directory
works unchanged. Consequences:

- `createDecision` numbers from the highest id found in any location, so a new
  record does not collide with an existing `docs/adr/0004-…`.
- The reference audit checks records in all locations.
- The freshness gate enforces `Applies-to` from any of them.

## Verification

- 3 new tests: discovery and numbering from `decisions/`, dangling reference in
  `docs/adr/`, and the gate firing on a `docs/adr/` record.
- 143/143 tests pass.

## Limits

- Only those five directories; a project using `architecture/decisions/` is not
  scanned. Extending the list is a one-line change but each addition widens what
  counts as a decision record.
- Files without a numeric prefix are ignored, by design: the id is the link.
- Two records with the same id in different directories are reported as a
  duplicate, not merged.

## Follow-up

Re-run the gate firing-rate batch after this change; the bypass path should no
longer appear, and the firing rate should approach the supersession rate.
