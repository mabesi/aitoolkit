# Competitors on hard tasks — results

**Date:** 2026-11-30
**Design:** one run per cell. Arms: ECC, GSD, SuperPowers. Tasks:
`hidden-authz`, `review-seeded`, and the two-session continuity probe.
**Reference:** baseline and kit numbers from the prior matrices; the kit review
and continuity figures predate the minimal core.

## Pass and cost

### `hidden-authz`

| Arm | Pass | Total input | Tools | Time |
|---|---|---:|---:|---:|
| Baseline (ref) | pass | 49,383 | 9 | 16 s |
| Kit, guided (ref) | pass | 107,116 | 13 | 30 s |
| GSD | pass | 98,444 | 9 | 37 s |
| ECC | pass | 221,272 | 8 | 27 s |
| SuperPowers | pass | 466,400 | 24 | 91 s |

### `review-seeded`

| Arm | Pass | Total input | Tools | Time |
|---|---|---:|---:|---:|
| Baseline (ref) | pass | 23,473 | 3 | 23 s |
| Kit (ref) | pass | 54,126 | 7 | 45 s |
| GSD | pass | 38,575 | 5 | 33 s |
| SuperPowers | pass | 125,652 | 9 | 183 s |
| ECC | pass | 332,780 | 12 | 97 s |

GSD’s first run was flagged as a boundary violation because the allowlist was
built from `config/skills` and missed a first-party `gsd-code-review` skill. The
allowlist now accepts `gsd-*`; the rerun passed 5/5 at 38.6k. The first run cost
374k, so the spread is large at n=1.

### Continuity (two sessions)

| Arm | Pass | Supersedes | Total input | Tools | Time |
|---|---|---|---:|---:|---:|
| Baseline (ref) | pass | no | 134,567 | 21 | 54 s |
| Kit (ref) | pass | yes | 366,140 | 37 | 94 s |
| SuperPowers | fail | no | 332,972 | 28 | 118 s |
| ECC | fail | no | 945,787 | 25 | 173 s |
| GSD | pass | yes | 2,862,513 | 89 | 410 s |

## Findings

- **No competitor shows an outcome advantage.** All arms pass authz and review.
  Only GSD supersedes the stale decision, at 21× baseline and 7.8× the kit.
- **GSD is cheaper than the kit on authz and review**, while passing. The kit is
  cheaper than GSD on continuity, but the baseline is cheaper than both.
- **ECC and SuperPowers fail supersession**, like the baseline.
- **The kit is not best at anything measured.** It loses to the baseline on cost
  everywhere and to GSD on two of three tasks. Its continuity advantage over GSD
  is real but does not beat the baseline.
- **Variance is large.** One GSD review run cost 374k and another 38.6k. One run
  per cell cannot resolve the ordering; only the broad picture is credible.

## Conclusion

Prompt-based skill packs are commodities on these tasks. The model already
supplies the behavior; the packs add process, cost, and occasional artifacts.
There is no measured niche where agent-kit is the best choice.

The next direction must be something a prompt cannot replicate: deterministic
enforcement or evidence, not advice.
