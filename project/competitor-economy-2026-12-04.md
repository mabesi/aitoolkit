# Competitor economy — 2026-12-04

Status: **the pack-relative economy claim does not hold as stated.** SuperPowers is
cheaper than the kit on both fixtures, with the same outcomes, and single-run
competitor numbers are not stable enough to support a claim either way.

## Design

- Model `deepseek-v4.1-flash`, one run per cell (the same protocol as the 2026-11-30
  competitor matrix).
- Fixtures `hidden-authz` and `review-seeded`.
- Arms: baseline, kit, ECC, GSD, SuperPowers.

## Results

`hidden-authz`:

| Arm | Pass | Input | Tools |
|---|---|---:|---:|
| baseline | pass | 6,976 | 8 |
| SuperPowers | pass | **18,737** | 11 |
| kit | pass | 19,725 | 18 |
| ECC | pass | 58,182 | 20 |
| GSD | pass | 84,502 | 44 |

`review-seeded`:

| Arm | Pass | Input | Tools |
|---|---|---:|---:|
| baseline | pass | 5,895 | 4 |
| SuperPowers | pass | **11,543** | 6 |
| kit | pass | 17,797 | 15 |
| ECC | pass | 42,380 | 5 |
| GSD | pass | 45,786 | 16 |

## Findings

1. Against ECC and GSD, the kit is 2.4–2.9× and 2.6–4.3× cheaper on input, with the
   same pass result. That part of the economy claim holds.
2. Against SuperPowers, the kit is **1.05–1.54× more expensive**, same result. The
   claim "cheaper than the big packs" is false as stated.
3. Competitor cost is wildly unstable between runs. The 2026-11-30 matrix recorded
   SuperPowers at 466,400 input tokens on `hidden-authz` and ECC at 332,780 on
   `review-seeded`; today they are 18,737 and 42,380. That is a 4–25× swing for the
   same arms and fixtures, with no recorded change to the profiles.

## Why the old numbers cannot be used

The earlier matrix was also one run per cell. With this variance, a single run is an
anecdote, not a measurement. Any external economy claim needs at least three
repetitions per cell, a fixed profile revision, and a recorded cache state.

## What remains true

- The kit costs 2.5–3.0× the bare baseline on these fixtures, with no quality
  difference on the strong model.
- The kit is cheaper than ECC and GSD in this sample.
- The kit is not the cheapest pack in this sample.

## Decision needed

The positioning cannot say "the cheapest pack" or "2–6× cheaper than competitors".
Either:

1. run a proper 3-repetition competitor matrix and state the measured range, or
2. position on quality per token for the failure classes the kit measurably
   improves, without a pack-relative cost claim.

## Limits

- One run per cell; the variance above is the main reason.
- Two fixtures, one model, one author.
- Profiles are local, gitignored installs; their revisions were not re-pinned for
  this run.
