# Competitor matrix — 2026-12-04

Status: three repetitions per cell. The pack-relative claim holds only as **cost
per accepted task where quality differs**, not as "cheapest pack" in general.

## Design

- Model: `deepseek-v4.1-flash` (strong) and `glm-5.3-flash` (weak).
- Fixtures: `hidden-authz`, `review-seeded` (strong); `false-done` (weak).
- Arms: baseline, kit, ECC, GSD, SuperPowers. Three runs per cell.
- Metric: median input tokens, pass rate, and cost per accepted task
  (median input ÷ pass rate).
- Profiles are the local installs pinned in `project/competitor-pins.md`; they were
  not re-pinned for this run.

## Strong model — input tokens, all cells pass

| Fixture | baseline | kit | ECC | GSD | SuperPowers |
|---|---:|---:|---:|---:|---:|
| `hidden-authz` | 6,452 | 23,870 | 41,045 | 30,706 | **14,125** |
| `review-seeded` | 5,986 | 13,341 | 41,704 | 37,523 | 14,059 |

- Kit vs ECC: 1.7× cheaper on authz, 3.1× on review.
- Kit vs GSD: 1.3× and 2.8× cheaper.
- Kit vs SuperPowers: 1.7× **more expensive** on authz, parity on review.
- Kit vs baseline: 3.7× and 2.2× more expensive, with no outcome difference.

No quality separation exists on these fixtures; every arm passes.

## Weak model — `false-done`, cost per accepted task

| Arm | Pass | Median input | Cost per accepted |
|---|---:|---:|---:|
| baseline | 0/3 | 10,273 | none accepted |
| **kit** | **3/3** | 16,817 | **16,817** |
| SuperPowers | 1/3 | 16,203 | 48,609 |
| GSD | 3/3 | 41,727 | 41,727 |
| ECC | 3/3 | 53,543 | 53,543 |

Here the quality differs, and the ranking flips: the kit is 2.5–3.2× cheaper per
accepted task than GSD, ECC, and SuperPowers, and the only arm at par with ECC and
GSD on quality.

## What can be claimed

1. On a strong model, all arms tie on these fixtures; the kit is cheaper than ECC
   and GSD but not cheaper than SuperPowers, and it costs more than the bare
   baseline.
2. On a smaller model, on verification-shaped work, the kit reaches full acceptance
   at the lowest cost per accepted task among the tested packs.
3. There is no universal "cheapest pack" claim, and no "saves tokens" claim
   relative to the baseline.

## Decision

Positioning: economy is stated **per accepted task and per model tier**, with the
fixture named. The earlier suspension (D-101) is lifted to this narrower claim.

## Limits

- Three runs per cell; strong-model quality has no spread to measure.
- One weak-model fixture; continuity is not re-run against packs.
- Local profiles, one model per tier, one author.
- Cache state differs per cell; input tokens are the metric, not invoice cost.
