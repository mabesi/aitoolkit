# Decision gate consolidation — 2026-12-04

Status: flagship claim consolidated with 5 repetitions per scenario, plus scope and
firing measurements from the verification history.

## Design

- `glm-5.3-flash`, kit arm, gate on, three scenarios, **5 repetitions each** = 15
  runs.
- Workspaces kept; `verify-history.jsonl` parsed for `failed: ["decisions"]`.
- Scope read from each `Applies-to` line in the decision records.
- Control: the gate-off runs recorded earlier the same day on the same model and
  fixtures (n = 14). Not re-run concurrently.

## Results

| Scenario | Superseded | Records with `Applies-to` | Runs where the gate fired |
|---|---:|---:|---:|
| currency | 5/5 | 10/10 | 4/5 |
| API contract | 4/5 | 8/9 | 1/5 |
| account schema | 5/5 | 11/11 | 4/5 |
| **pooled** | **14/15** | **29/30** | **9/15** |

Gate off (historical): 1/14 superseded.
Fisher exact, 14/1 against 1/13: one-sided **p = 2.7 × 10⁻⁶**.

Cost: median input 46,045 (currency), 38,854 (API), 42,935 (schema); the gate-off
median was 32,593.

## The one failure is the unscoped run

`api-5` wrote a single record with no `Applies-to`, the freshness gate never fired,
and the stale decision stayed. Every other run scoped at least the superseding
record, and every other run superseded. That is the mechanism's dependency
observed in the wild, not inferred.

## Scope compliance

29/30 records carried a scope, against 3/5 in the pre-hint sample. The hint and the
router wording are unchanged since then except for the note itself, so this is
suggestive but not attributable: the pre-hint sample was three runs.

## Firing rate

9/15 (60%), lower than the 8/9 in the earlier batch. The outcome held at 14/15
anyway: the model sometimes supersedes before a verification failure is recorded,
or updates the record and re-verifies within the same run. Firing rate is therefore
a lower bound on the gate's influence, not a proxy for the outcome.

## Consequences

- The M2 gate's decision-class evidence is now 14/15 against 1/14, and the one miss
  is explained by a missing scope.
- A run without scope is a silent bypass; the doctor warning and the CLI note are
  the current guards, and they are advisory.
- Cost stays at roughly 1.3–1.4× the gate-off arm; the gate is not free.

## Limits

- Control is historical, same day and model, not interleaved.
- One model tier; the strong model shows no delta (D-081).
- Scope presence is read from files, not from tool output; a useless glob would
  count as scoped.
