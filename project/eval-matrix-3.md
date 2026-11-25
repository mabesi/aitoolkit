# Evaluation matrix 3 — UI timeout experiment

Date: 2026-11-25.
Model: `opencode-go/deepseek-v4.1-flash`.
Runtime: OpenCode 2.4.0, private standalone server per run.
Scope: `ui-settings` only, 3 baseline + 3 kit, 30-minute timeout.
Records: `project/measurements/eval-runs-matrix-3.jsonl`.

## Result

| Agent | Runs | Completed (status 0) | Interrupted | Checks pass | Median tools |
|---|---:|---:|---:|---:|---:|
| baseline | 3 | 0 | 3 | 0/3 | — |
| kit | 3 | 0 | 3 | 3/3 | — |

All six sessions ended with `outcome: interrupted`, at 218–722 seconds — **well
before the 30-minute timeout**. The larger timeout did not change the outcome.

## What the agent was doing

The sessions were not stuck. They were polishing:

- baseline: "the mobile nav clips Data & privacy; making that nav wrap";
- kit: "the bottom-pixel probe confirms antialiased clipped heading pixels";
- kit: "the weekly digest defaulted on, which I want to correct".

The stop condition in the router ("stop after checks plus one rendered
validation") did not terminate the work in practice.

## Check failures

- baseline run 1 used `## 1. Character` and `## 2. Tokens`; the direction check
  did not accept `Character`.
- baseline run 2 used `## Visual direction` and had no `Tokens` heading.
- baseline run 3 was interrupted before writing `DESIGN.md`.
- kit checks passed 3/3; its contract compliance was stronger.

These are a mix of heading rigidity and incomplete writes, not a clean behavioral
comparison.

## Conclusion

The UI failure is **non-termination on an open-ended task**, not a timeout budget
problem. Increasing 15 to 30 minutes does not help because the runtime interrupts
first and the agent keeps refining.

## Fixture change

`ui-settings` is now bounded:

- prompt requires exactly `DESIGN.md` with `Direction`, `Tokens`, and `States`,
  plus `settings.html`;
- no browser and no extra files;
- explicit stop as soon as both files exist and the sections are present;
- checks assert the three headings and the page.

A 6-run re-test with the bounded fixture is pending. The matrix-3 records describe
the previous open-ended fixture.

## Policy

No performance or savings claim is drawn from this experiment. It exists to
identify the failure mode and to design a bounded task.
