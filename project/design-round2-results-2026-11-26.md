# Design round 2 — results

**Status:** gas complete; bank retry in flight.
**Protocol:** `project/design-round2-brief.md`. Same brief and wrapper for every
arm; only the skill activation line differs.

## Gas depot — completed

| Arm | Status | Input | Output | Cache read | Tools | Duration | Layout 320/390 |
|---|---|---:|---:|---:|---:|---:|---|
| kit-full | completed | 88,689 | 25,762 | 121,472 | 6 | 11 min | pass |
| UIPRO | completed | 240,439 | 55,865 | 14,824,832 | 91 | 32 min | pass |
| Impeccable | completed | 310,572 | 57,492 | 13,250,560 | 100 | 35 min | pass |

Relative to kit-full:

- UIPRO: input **+171%**, output **+117%**, tools **+1,417%**, duration **+191%**.
- Impeccable: input **+250%**, output **+123%**, tools **+1,567%**, duration
  **+218%**.

All three gas pages pass the 320/390 layout probe. The round 1 failure mode —
horizontal filters with a hidden scrollbar — is gone in all three: each page
wraps the filters instead of hiding them.

This is a cost and layout result, not a quality verdict. The blind review is
still required.

## Bank site — first attempt stalled

The first parallel bank wave produced no file in any arm. All three CLI runs
exited 1 after the harness's 40-minute ceiling. The harness initially missed the
timeout because OpenCode exits with status 1 instead of a signal; `isTimedOut`
now infers a timeout when a failed run reaches the ceiling. The three records are
marked `timedOut: true` with a note.

Retry: sequential, one arm at a time, 45-minute ceiling.

## Limits

- One run per arm and task.
- No provider pricing; tokens are not cost.
- The layout probe is mechanical and does not judge hierarchy or taste.
- The blind review is single-reviewer until a second reviewer is added.
