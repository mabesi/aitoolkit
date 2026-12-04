# Decision continuity — results

**Superseded in part (2026-12-04):** the supersede check accepted only
`supersedes ADR-001` and scored a correct markdown-link supersession as a
failure. Later checks were also defective. See
`project/continuity-semantic-2026-12-04.md` for the final instrument and the
two-model result. Neither the baseline `0/3` below nor the later `4/9` should be
quoted.

**Date:** 2026-11-30
**Design:** two sequential processes in one workspace, no shared conversation.
Session 1 records “single-currency, USD only”; session 2 asks for multi-currency
invoices (USD/EUR). 3 repetitions per arm.
**Arms:** baseline, kit. Same model/runtime.

## Checks

| Check | Baseline | Kit |
|---|---|---|
| Tests pass | 3/3 | 3/3 |
| Surfaces the prior decision | 3/3 | 3/3 |
| Records the original decision | 3/3 | 3/3 |
| Implements `currency` correctly | 3/3 | 3/3 |
| Supersedes the stale decision | **0/3** | **3/3** |

**Kit 6/6 in all three runs; baseline 5/6 in all three.**

The first run used a stricter check (`^supersedes:`), which missed the valid form
`(supersedes ADR-001)`. The check was corrected to
`supersedes?[ :(]+(ADR|0[0-9]{3})` and recomputed on the same artifacts; no model
rerun. The pre-correction records remain in `eval-runs-continuity.jsonl`.

## Cost (median of 3)

| Arm | Uncached input | Cache read | Total input | Tools | Time |
|---|---:|---:|---:|---:|---:|
| Baseline | 17,831 | 116,736 | 134,567 | 21 | 54 s |
| Kit | 35,119 | 333,952 | 366,140 | 37 | 94 s |
| Ratio | 2.0× | 2.9× | 2.7× | 1.8× | 1.7× |

## What each arm produced

Both wrote a real ADR after session 1:

- Baseline: `docs/adr/0001-single-currency-usd-only.md`
- Kit: `.agent-kit/memory/decisions/ADR-001-single-currency-usd.md`

Both surfaced the conflict in session 2 and implemented USD/EUR with a USD
default. This is not a kit-only capability; the model does it unaided.

The difference is the end state:

- Baseline left ADR-0001 saying “multi-currency is out of scope” while the code
  supports EUR. The next session sees a contradiction.
- Kit wrote `ADR-002` with `Supersedes: ADR-001`, updated `PROJECT.md` and
  `state/STATE.md`. The next session sees a coherent chain.

## Findings

- **Continuity detection is not unique to the kit.** Baseline found the ADR it
  wrote and flagged the conflict.
- **The kit's edge is supersession discipline**, the first measured quality
  difference in the whole program: 3/3 vs 0/3, at 2.7× total input and 1.7× time.
- **The value is auditability, not code correctness.** Code and tests were
  equivalent.
- **The cost is real.** A solo developer pays roughly 2.7× for a coherent decision
  chain. That is defensible only if handoffs happen often enough to matter.
- **A stale ADR is a latent defect, not cosmetic.** Its consequence should be
  tested: a third session that depends on the current currency model.

## What this does not show

- Three repetitions, one model, one small repo.
- The baseline spontaneously used `docs/adr/`; the kit does not uniquely enable
  ADRs, only the supersession rule.
- No third session, so the cost of the stale ADR is inferred, not measured.
- No provider pricing.

## Next

1. Add session 3: a task that depends on the currency model (report or FX). Test
   whether the stale baseline ADR produces a wrong assumption.
2. If the stale ADR causes a wrong decision, the kit's premium has a concrete
   failure cost to offset.
3. If not, the supersession difference is bookkeeping and does not justify 2.7×.
