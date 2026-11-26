# Personal design review — results

**Date:** 2026-11-26.
**Status:** 15 cases generated. **14 completed; 1 timed out after producing the
page.** The user's blind perceptual review is pending. **No quality claim.**
**Records:** `project/measurements/eval-runs-personal-design.jsonl`.
**Gallery:** `review-personal/index.html` (local, gitignored).
**Mapping:** `review-personal/mapping.json` — sealed until scoring is complete.

## Protocol

- Five prompts from the maintainer, preserved verbatim in
  `project/design-personal-review-prompts.md`.
- Shared wrapper: self-contained HTML, mock data, PT-BR/BRL, responsive,
  no external assets, stop condition.
- Same product brief for all arms; one arm-specific skill invocation line:
  `ak-design`, `impeccable`, `ui-ux-pro-max`.
- One run per task and arm; same model (`opencode-go/deepseek-v4.1-flash`) and
  runtime (OpenCode 2.4.0).
- Isolated config per arm; no host skills.
- Blind gallery labels A/B/C; mapping sealed.

## Activation

All 14 completed runs loaded their expected skill. The timed-out run also loaded
`impeccable` and produced a 161 KB page before the process ended.

The first attempt with only the generic wrapper did **not** activate Impeccable
or UIPRO (`skillCalls: []`). The explicit per-arm invocation is therefore part of
the valid protocol. Evidence: `eval-runs-personal-preflight.jsonl`.

## Per task

Times are minutes. The classifieds Impeccable run timed out after producing the
page.

| Task | Kit input | Kit min | UIPRO input | UIPRO min | Impeccable input | Impeccable min |
|---|---:|---:|---:|---:|---:|---:|
| Gas depot app | 134,907 | 16.3 | 122,819 | 12.7 | 262,778 | 29.0 |
| Bank site | 107,369 | 9.1 | 101,200 | 10.7 | 187,356 | 21.7 |
| Geofenced classifieds | 139,792 | 14.5 | 284,792 | 36.5 | 293,753 | 32.6 (timeout) |
| Crypto marketplace | 113,227 | 12.7 | 167,163 | 21.7 | 287,035 | 35.3 |
| Luxury store | 151,237 | 16.6 | 180,186 | 20.5 | 273,798 | 40.0 |

## Medians

| Metric | Kit-full | UIPRO | Impeccable |
|---|---:|---:|---:|
| Input | **134,907** | 167,163 | 273,798 |
| Output | **37,289** | 56,027 | 74,862 |
| Tools | **14** | 57 | 110 |
| Duration | **14.5 min** | 20.5 min | 32.6 min |

- Kit vs Impeccable: input **−50.7%**, output −50.2%, tools −87.3%, duration
  **−55.5%**.
- Kit vs UIPRO: input **−19.3%**, output −33.4%, tools −75.4%, duration
  **−29.3%**.
- On input/time, UIPRO beat the kit on gas and bank by a small margin; the kit
  was cheaper on classifieds, crypto, and luxury.
- Impeccable was the most expensive and slowest on every task, and hit the only
  timeout.

## User review (blind, mapping opened after)

The user chose not to fill the score sheet because all arms looked too similar;
the decision was partly taste. The review was blind; the mapping was opened only
after the choices.

| Task | Case | Arm | Reason |
|---|---|---|---|
| Gas depot | C | UIPRO | A/B hid status filters with no visible scrollbar; C showed only three statuses but was the least broken |
| Bank site | C | UIPRO | all text-first; chosen by taste |
| Classifieds | A | kit-full | compact, scannable list; B/C had oversized or half-clipped cards |
| Crypto | B | UIPRO | only arm with a distinct black/orange palette; all lacked a task-first home |
| Luxury | B | Impeccable | tabs helped; the kit also had tabs; chosen by taste |

**Preference: UIPRO 3/5, kit-full 1/5, Impeccable 1/5.**

Concrete defects:

- **Gas filters:** the kit and Impeccable use horizontal overflow with a hidden
  scrollbar; labels are clipped and there is no affordance. UIPRO avoided the
  overflow by showing only three statuses, which is incomplete. **Horizontal
  scroll is not the defect**; the hidden affordance and clipped labels are. The
  brief may choose horizontal scroll.
- **Bank and crypto first screens:** both lead with text; the primary function is
  not immediately available.
- **Classifieds:** UIPRO/Impeccable cards are too large or half-visible; the kit's
  compact list is the only one that scans quickly.
- **Palette:** most arms defaulted to cream/black/green; UIPRO's crypto palette
  was the exception.
- **Role ambiguity:** the gas prompt did not say depot staff vs customer; the bank
  prompt did not say the simulator is the primary function. The one-shot test had
  no interview or alternative exploration.

The kit is cheaper and faster, but **not preferred overall**. Its wins are list
scanability and cost; its losses are first-screen focus, density, overflow, and
visual differentiation.

### Follow-up correction

The first fix after the review prescribed compact lists. The maintainer clarified
that compact lists are valid for a comparison-heavy list, not for every app. The
rule is now **outcome-first**: the first screen delivers the result that made the
user open the app (simulate a loan, order gas, scan a document, see the inbox,
choose a food type, upload or edit a video). The layout (rows, cards, map, grid,
editor canvas) is chosen for that screen and validated with the developer. If the
agent must decide without the developer, it states why the choice fits.

## Caveats

- One run per task and arm; no confidence interval.
- Large, open-ended prompts; the model is stochastic.
- The timeout case produced a page and passed the file check, but the process
  did not exit; treat it as a reliability flag.
- No provider pricing; tokens are not cost.
- The quality review is single-reviewer (the user) and perceptual; a public claim
  still needs a second reviewer or must be labeled single-reviewer.

## Next

1. `ak-design` now has outcome-first and layout-choice rules: pick the pattern
   per screen goal, validate with the dev, justify when forced; compact lists are
   one option, not a default (1,498 tokens).
2. Round 2: run a short interview to produce an aligned brief, give the same brief
   to every arm, and start with gas and bank (2 tasks × 3 arms). Add a 320/390
   overflow check.
3. If the kit improves, repeat the full five tasks; if not, iterate before any
   design claim.
