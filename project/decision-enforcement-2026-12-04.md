# Decision enforcement — 2026-12-04

Status: implemented; **the experiment failed its prediction**. The mechanism
works where the model engages, but it does not fix weak-model staleness.

## Change under test

1. `kitskill decision new "<title>" [--supersedes ADR-NNN]` numbers the record,
   writes the sections, and marks the older record `superseded by`.
2. `kitskill decision audit` fails on a dangling `ADR-NNN` reference or a
   duplicate id.
3. `verify` runs the audit at level 2+ as a `decisions` check.
4. The router tells the agent to record decisions with the command and never cite
   a missing ADR.

Implemented in `templates/scripts/decisions.mjs`, `templates/scripts/verify.mjs`,
`bin/cli.mjs`, the installer file list, and the router. Seven tests added;
135/135 pass.

## Prediction

From D-075: with a mechanical record, the glm kit should stop leaving the
recorded decision stale, rising above the baseline's 8/9 on the semantic check.

## Test

`glm-5.3-flash`, currency scenario, kit arm, 3 repetitions, cutoff
2026-12-04T03:04:12Z. Baseline from the semantic run: 3/3.

**Result: kit 0/3, unchanged.** All three runs failed the supersede check and the
response-awareness check; implementation, behavior, and tests passed.

## Inspection of a kept run

- `.kitskill/scripts/decisions.mjs` was installed.
- Session 1 wrote `ADR-001-single-currency-usd-only-…md` through the new command.
- `STATE.md` listed `ADR-001` under "Decisions (session)".
- `verify` reported `decisions PASS` alongside `test PASS`.
- Session 2 implemented multi-currency and **did not** create `ADR-002` or mark
  `ADR-001` superseded.

So the artifact exists, the reference resolves, and the gate is green while the
record is stale. The model followed the scaffolding when it recorded the
decision, then failed to revisit the record when behavior changed.

## What this establishes

- The audit is sound for what it claims: it proves that references resolve.
- Reference-level enforcement is not revision-level enforcement. A stale record
  passes every check we added.
- The weak-model failure is not "does not know how to record"; it is "does not
  re-open a recorded decision". Tooling that only supplies a better write path
  cannot close that gap.

## Next option, not adopted

Require a decision touch when a contract-bearing path changes: if the diff
touches `api/`, `contracts/`, `schema`, `migrations/`, or `openapi`, and no
decision record was added or modified, `verify` fails at level 3 with
"decision record required". This is deterministic and model-independent, at the
cost of false positives on mechanical edits.

The alternative is to accept the claim limit: memory and continuity help models
that already execute the process; they are not a weak-model upgrade.

## Limits

- Three runs, one scenario, one model, one inspection.
- The strong model was not re-run after the change; it already superseded 9/9.
- No human review of the ADR content itself.
