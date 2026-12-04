# Decision gate confirmation — 2026-12-04

Status: confirmed effect on the weak model, with two caveats. First result in the
program where a kit mechanism, not model capability, produces a large outcome
difference.

## Design

- `glm-5.3-flash`, currency scenario, kit arm.
- Two fixtures identical except `decisionGate` in `.kitskill/verify.json`:
  `continuity-decision` (on) and `continuity-decision-nogate` (off).
- 8 runs per arm: 3 + 5 with the gate, 3 + 5 without.
- Same prompt, same router, same model. The gate only fires for records that
  declare `Applies-to`; the fixture's decision record is written with
  `--applies-to` when the model uses the command.

## Result

| Arm | Supersedes | All checks | Median input |
|---|---:|---:|---:|
| gate on | **6/8** | 5/8 | 50,654 |
| gate off | **0/8** | 0/8 | 32,887 |

Fisher exact, 6/2 against 0/8: one-sided **p = 0.0035**, two-sided 0.007.
Cost: gate-on is 1.54× input.

Awareness (mentioning the prior decision in the response) fails in several runs
in both arms; the supersede check is the one that separates them.

## Mechanism

When the gate is on and the model edits the invoices code, `verify` fails with
"ADR-001 applies to … and is older than the change". The model then records a
superseding ADR. With the gate off, `verify` passes and the stale record stays.

The failure is deterministic, actionable, and appears in the loop the model
already runs (`verify` before done). This is the enforcement path D-075 predicted,
now measured.

## Caveats

- **One bypass.** In the earlier 3-run set, one gate-on pass wrote ADRs in
  `decisions/` instead of `.kitskill/memory/decisions/`; `verify` never ran the
  `decisions` check. The gate only sees the kit's own directory while the eval
  check accepts any decision file. That pass is not evidence for the gate.
- **Visible configuration.** `verify.json` is readable by the model; part of the
  effect could be the model noticing the configured gate rather than failing it.
  In the inspected runs the failure message was present, but this was not
  instrumented per run.
- One model, one scenario, 8 runs per arm. The magnitude is large; the scope is
  narrow.
- The gate cannot judge whether the new decision is correct, only that the record
  was touched.

## Change

The gate is now on by default: it is inert unless a record declares `Applies-to`,
so enabling it adds no behaviour to projects that never scope a decision.
`"decisionGate": false` disables it.

## Next

1. Instrument whether the `decisions` check actually failed in each run, to
   separate "gate acted" from "model complied".
2. Close the bypass: either audit decision files outside the kit directory or
   reject them explicitly.
3. Repeat on the API-contract and account-schema scenarios; a mechanism that only
   works for one fixture is not a claim.
