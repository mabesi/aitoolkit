# Noisy output and cost — 2026-12-04

Status: negative at the agent level. The compression is real; the saving is not.

## Hypothesis

Long command output dominates input tokens on debugging tasks. If the kit routes
output through `shrink-output`, the agent reads less and costs less.

## Unit measurement

`filterOutput` on 20,003 lines (20,000 `PASS` lines, one assertion failure, stack
line, summary):

- 20,003 lines → 3 lines, 20,000 omitted.
- 81,314 estimated tokens → 27 (**99.97% reduction**), failure and context kept.

So the script does what it claims.

## Agent test

New fixture `noisy-failure`: `check.mjs` prints 20,000 `PASS` lines, then an
assertion failure for an unrounded discount (`90.945` against `90.95`). The agent
must fix `src/discount.js`.

3 runs per arm, `deepseek-v4.1-flash`:

| Arm | Pass | Input tokens (runs) | Tools |
|---|---:|---|---:|
| baseline | 3/3 | 5,881 / 6,182 / 6,048 | 4–5 |
| kit | 3/3 | 12,842 / 25,396 / 15,502 | 15–27 |

Baseline cost is already ~6k tokens: the runtime truncates tool output before it
reaches the model. The 20,000 lines never enter the context, so there is nothing
for `shrink-output` to save. The kit arm is 2.4–4.2× more expensive and uses 3–5×
more tools for the same outcome.

## What this means

- The script's value is bounded by the runtime: it helps when output is not
  truncated, or when truncation hides the failure. It does not reduce agent cost
  on a runtime that already caps tool output.
- Routing every long command through the script is not free: it adds a tool call
  and process steps, which is the opposite of a saving.
- A cost claim needs a runtime where raw output reaches the model. This harness is
  not that runtime.

## Decision

No product change. The router keeps "Filter noise with `shrink-output`" rather
than a stronger "pipe everything" instruction. The fixture stays as a regression
for truncation behaviour.

## Limits

- One model, one fixture, three runs per arm.
- The failure sat at the end of the log; a failure in the middle could behave
  differently under truncation.
- Input tokens include the kit's installed files read by the agent; the
  comparison is end-to-end, not the script in isolation.
