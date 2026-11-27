# Kit A/B — old vs current

**Date:** 2026-11-26
**Question:** did the updated `ak-design` change the three remaining surfaces for
the better?
**Tasks:** classifieds, crypto marketplace, luxury store. Same prompts, model,
and wrapper; one run each side. Kit-only, full `ak-design` path.

## Runs

| Task | Side | Input | Output | Tools | Duration | 320/390 layout |
|---|---|---:|---:|---:|---:|---|
| Classifieds | old | 139,792 | 43,683 | 5 | 15 min | fail |
| Classifieds | current | 338,564 | 81,293 | 132 | 30 min | fail |
| Crypto | old | 113,227 | 38,109 | 3 | 13 min | pass |
| Crypto | current | 96,497 | 36,046 | 6 | 9 min | **fail** |
| Luxury | old | 151,237 | 37,289 | 14 | 17 min | pass |
| Luxury | current | 131,696 | 39,224 | 4 | 13 min | pass |

Old = round 1 kit output. Current = kit with mandatory brief, opening models, and
the visual direction library.

## What changed in cost

- **Crypto and luxury** got cheaper and faster: input −15% and −13%, duration
  −31% and −24%, tools 6 and 4.
- **Classifieds** got much more expensive: input +142%, output +86%, tools
  5 → 132, duration 15 → 30 min. The cause is not proven; the run likely
  iterated far more after the new direction step. Treat it as a cost regression
  to inspect, not a general rule.

## Layout probe

- Classifieds: both sides fail. Old hides “Escolher grupo no mapa”; current
  hides “Grupos próximos”. The defect persists under a different label.
- Crypto: old passes; current fails on “Filtrar por categoria” with a thin
  scrollbar and no visible affordance at 320/390.
- Luxury: both pass.

The current pages use `scrollbar-width: thin`, but mobile Chrome does not show
the bar at rest. A thin scrollbar alone is not a visible affordance on the
target viewport. The rule needs a mask, arrow, or another cue that exists before
interaction.

## Review

The gallery is `review-kit-ab/index.html`: three tasks, two blind cases each.
The mapping is in `review-kit-ab/mapping.json` and stays closed until the picks
are recorded.

Do not choose from the metrics. Choose from the first screen, the main task, the
text density, the use at 320/390, and whether the visual direction feels specific
to the product.

## Limits

- One run per side and task; no confidence interval.
- Text-first gallery; no automated visual regression.
- The layout probe is mechanical; it does not judge hierarchy or taste.
- No public claim until the review and a second reviewer.

## Files

- Records: `project/measurements/eval-runs-kit-ab.jsonl`
- Old outputs: `review-personal/personal-*/*.html`
- Current outputs: `review-kit-ab/*/new.html`
- Gallery: `review-kit-ab/index.html` (local, gitignored)
