# Design calibration — 2026-11-25

**Status:** calibration runs 1 and 2. Run 2 activated the tools. **Provisional.**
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

## Calibration 2 — activation fixed

Each arm received an explicit activation instruction. `kit` kept the lite UI
rule; `kit-full` removed it so `ak-design` could load.

| Arm | Skill call | Input | Cache read | Output | Tools | Duration | Rubric |
|---|---|---|---|---:|---:|---:|---:|---:|
| Baseline | `[]` | 11,885 | 49,152 | 5,709 | 7 | 46.6 s | 23 |
| Kit lite | `[]` | 12,739 | 64,640 | 5,076 | 8 | 42.4 s | 26 |
| Kit-full | `["ak-design"]` | 50,728 | 172,544 | 17,732 | 9 | 255.1 s | **29.5** |
| Impeccable | `["impeccable"]` | **96,995** | 302,464 | 23,777 | 16 | **536.4 s** | **29.5** |
| UIPRO | `["ui-ux-pro-max"]` | 47,719 | 166,400 | 15,532 | 13 | 239.8 s | 29 |

All five passed every check and the boundary check.

### Output shape

| Arm | DESIGN.md | settings.html | HTML KB | Inputs | Buttons | Media | CSS vars |
|---|---:|---:|---:|---:|---:|---:|---:|
| Baseline | 71 | 476 | 15.2 | 0 | 11 | 2 | 16 |
| Kit lite | 70 | 565 | 14.3 | 5 | 3 | 1 | 25 |
| Kit-full | 83 | 1,326 | 48.8 | 16 | 6 | 3 | 39 |
| Impeccable | 157 | 1,851 | 71.2 | 24 | 5 | 5 | 33 |
| UIPRO | 105 | 1,464 | 44.6 | 13 | 6 | 5 | 39 |

### Provisional scores

Single reviewer, not blind. The directions are genuinely different: kit-full
(warm paper, amber, serif), UIPRO (warm paper, teal, Lora/Raleway), Impeccable
(cool limestone, ultramarine, grotesk, explicitly refuses the cream/serif
cliché).

- **Kit-full vs Impeccable:** kit-full used ~48% of Impeccable's input and ~53%
  of its duration for the same provisional score (29.5).
- **Kit-full vs UIPRO:** near parity. UIPRO used ~6% less input and ~6% less
  time; kit-full produced ~14% more output. One run cannot separate them.
- **Kit-lite vs baseline:** ~7% more input, ~11% less output, ~9% less time, and
  +3 rubric points. It is the efficiency option for bounded UI.
- **All arms passed** the deterministic gate; no timeouts.
- The design tools produce much larger files (44–71 KB vs 14–15 KB); that is not
  automatically better. Implementation quality was scored 4–4.5, not 5.

## Next

1. Run three repetitions per arm (15 runs) on `ui-settings`.
2. Score blind with two reviewers; report agreement.
3. Add a richer task (dashboard or landing page) where the design tools have more
   room to differentiate.
4. No public claim until the repetitions and blind review are complete.
