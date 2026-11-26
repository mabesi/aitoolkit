# Design calibration — 2026-11-25

**Status:** calibration run 1. **Provisional. Tools were not activated.**
One task, one run per arm, one non-blind reviewer. No public claim.

## Task

`ui-settings`: a settings page for a small notes app. `DESIGN.md` with Direction,
Tokens, States; `settings.html`; no browser, no extra files.

## Deterministic results

All four arms passed every check and the boundary check.

| Arm | Status | Checks | Input | Cache read | Output | Tools | Duration | Skill calls |
|---|---|---:|---:|---:|---:|---:|---:|---|
| Baseline | 0 | 5/5 | 10,769 | 47,872 | 5,475 | 6 | 57.2 s | `[]` |
| Kit (lite path) | 0 | 5/5 | 15,453 | 58,880 | 7,724 | 7 | 50.9 s | `[]` |
| Impeccable | 0 | 5/5 | 77,653 | 382,848 | 21,180 | 16 | 341.9 s | `[]` |
| UIPRO | 0 | 5/5 | 47,683 | 114,304 | 13,804 | 7 | 265.5 s | `[]` |

## Output shape

| Arm | DESIGN.md | settings.html | HTML KB | Inputs | Buttons | Media | ARIA names | CSS vars |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Baseline | 76 lines | 467 lines | 14.8 | 1 | 5 | 3 | 6 | 11 |
| Kit | 74 lines | 604 lines | 21.7 | 5 | 4 | 3 | 4 | 16 |
| Impeccable | 148 lines | 1,895 lines | 55.5 | 19 | 5 | 4 | 10 | 67 |
| UIPRO | 82 lines | 1,337 lines | 40.7 | 7 | 10 | 4 | 11 | 26 |

All four are self-contained, with no external stylesheet or script.

## Provisional rubric

Single reviewer, not blind. Scale 0–5; total out of 30.

| Dimension | Baseline | Kit | Impeccable | UIPRO |
|---|---:|---:|---:|---:|
| Product fit and hierarchy | 4 | 5 | 5 | 5 |
| Originality | 3 | 4 | 5 | 4 |
| Typography, color, spacing | 4 | 4 | 5 | 5 |
| States and interaction | 4 | 5 | 5 | 5 |
| Accessibility and responsive | 4 | 4 | 5 | 4 |
| Implementation quality | 4 | 4 | 4.5 | 4 |
| **Total** | **23** | **26** | **29** | **27** |

## Interpretation

- **Kit-lite is close to baseline cost** (1.4× input, 1.4× output, similar time)
  and scored 3 points above baseline in this provisional review.
- **Impeccable and UIPRO cost 4.4–7.2× baseline input** and 2.5–3.9× output for
  1–3 rubric points over the kit. Their designs are much larger and more
  elaborate.
- **The kit arm used the lite path**, not `ak-design`: the router deliberately
  skips `ak-design` for bounded UI. The full design skill was not tested.
- **No arm made a skill-tool call.** The premium tools may have contributed only
  through their metadata/descriptions, not their full bodies. The comparison is
  therefore **not a valid tool comparison yet**.

## What this calibration proved

- The harness isolates arms and runs them end to end.
- All arms pass the deterministic gate.
- The rubric can distinguish output quality.
- The current token/time spread is large enough to measure.
- Tool activation is the next failure to fix.

## Next

1. Add explicit activation per arm: load `impeccable` or `ui-ux-pro-max` before
   writing; add a `kit-full` arm with the lite-skip line removed so `ak-design`
   can load.
2. Rerun the four arms plus `kit-full`, one run each.
3. Verify `skillCalls` contains the expected ID before scoring.
4. If activation works, repeat with three runs and two blind reviewers.
5. Then add a richer task (dashboard or landing page), where design tools should
   have more room to differentiate.
