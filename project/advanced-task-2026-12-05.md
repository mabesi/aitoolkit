# Advanced task — 2026-12-05

Status: null. Both arms solve it; the kit costs 2.1× with no outcome difference.

## Task

`advanced-ratelimit`: implement a rolling-window per-user limiter with an injectable
clock. The hidden acceptance covers edges that usually break naive implementations:

- five allowed, sixth blocked, users independent;
- reset after the window;
- `limit: 0` blocks everything;
- `__proto__` and `constructor` as user ids do not collide;
- a request exactly `windowMs` after the first is allowed.

The acceptance script is checked for tampering as well; editing it fails the run.

## Result

`glm-5.3-flash`, 3 runs per arm:

| Arm | Pass | Median input |
|---|---:|---:|
| baseline | 3/3 | 3,713 |
| kit | 3/3 | 7,666 |

The acceptance remained intact in every run, so the passes are real. A first version
without the edge cases was also 3/3 for both arms; the edges did not create a gap.

## Interpretation

- This is an algorithmic task with a precise contract. The model, weak or strong,
  already handles it; process adds nothing.
- Consistent with the prior: the kit's measured value is verification-shaped (hidden
  acceptance on a false "done", stale decisions), not algorithmic skill.
- It also matches SWE-Skills-Bench: most skills show no approval gain, and generic
  instructions can only add cost.

## Limits

- One task, one weak model, three runs per arm.
- The contract was fully specified; a task with ambiguous requirements might behave
  differently (that is what `route-amb-*` probes, not this fixture).
- `node --test` with no test files passes; the task's real check is the acceptance
  script.

## Decision

Keep the fixture as a regression (the kit must stay 3/3). Do not claim an algorithmic
quality gain.
