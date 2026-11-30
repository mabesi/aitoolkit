# Design matrix — results

**Date:** 2026-11-30
**Status:** reviewed. Kit preferred 3/5; UIPRO 1/5; Impeccable 1/5.
**Tasks:** gas depot, bank site, classifieds, crypto marketplace, luxury store.
**Arms:** kit-full, Impeccable, UIPRO. One run per task and arm.
**Protocol:** same brief per task, identical wrapper, one arm-specific skill
activation line. Parallel arms per task.

## Metrics

| Task | Arm | Input | Output | Tools | Time | Layout recheck |
|---|---|---:|---:|---:|---:|---|
| Gas | kit-full | 90,883 | 26,171 | 3 | 13 min | pass |
| Gas | UIPRO | 162,380 | 34,375 | 21 | 22 min | pass |
| Gas | Impeccable | 322,009 | 52,737 | 65 | 41 min | pass |
| Bank | kit-full | 85,201 | 26,669 | 5 | 11 min | pass |
| Bank | UIPRO | 148,460 | 46,197 | 50 | 20 min | pass |
| Bank | Impeccable | 279,069 | 46,638 | 72 | 30 min | pass |
| Classifieds | kit-full | 213,960 | 60,722 | 95 | 30 min | pass |
| Classifieds | UIPRO | 226,280 | 59,300 | 37 | 27 min | pass |
| Classifieds | Impeccable | 329,541 | 73,348 | 111 | 40 min | pass |
| Crypto | kit-full | 168,867 | 53,689 | 84 | 25 min | pass |
| Crypto | UIPRO | 263,972 | 70,501 | 106 | 39 min | **fail** |
| Crypto | Impeccable | 286,566 | 70,045 | 110 | 45 min (timeout) | **fail** |
| Luxury | kit-full | 188,213 | 52,671 | 81 | 21 min | pass |
| Luxury | UIPRO | 229,720 | 64,033 | 92 | 35 min | pass |
| Luxury | Impeccable | 277,269 | 73,994 | 121 | 33 min | **fail** |

Medians: kit **168,867 in / 52,671 out / 81 tools / 21 min**; UIPRO
**226,280 / 59,300 / 50 / 27 min**; Impeccable **286,566 / 70,045 / 110 / 40 min**.

Tokens are not cost. No provider pricing is applied.

## Layout recheck

The checker was corrected twice during the run:

- skip links are no longer counted as offscreen content;
- fade affordances in a parent/sibling `::before`/`::after` are recognized.

Recheck results are in `project/measurements/design-matrix-layout-recheck.json`.
Kit-full passes all five tasks. UIPRO fails crypto; Impeccable fails crypto and
luxury. The original records still show the pre-fix results for gas kit, crypto
kit, and luxury kit; the recheck supersedes them.

## Failures and anomalies

- **UIPRO luxury:** first attempt exited at 3 minutes with no page. Retry produced
  a page and passed the layout check.
- **Impeccable crypto:** produced a page but hit the 45-minute ceiling; layout
  still fails.
- **Impeccable luxury:** produced a page; layout fails on category rails.
- **UIPRO crypto:** produced a page; layout fails on popular-search and category
  rails.

## What this shows

In this single run, kit-full is the cheapest in median input, output, and time,
and the only arm passing all five 320/390 layout rechecks. UIPRO uses fewer tools
in median but more input and time. Impeccable is the most expensive and slowest.

It does **not** show design quality. All 15 pages need the blind review. The
matrix uses one run per cell and parallel arms; absolute token counts include
contention and are not comparable to solo runs.

## Blind review

Mapping opened after the choices.

| Task | Chosen | Arm | Reason |
|---|---|---|---|
| Gas | B | kit-full | All opened on the order queue; kit had less text and more compact cards. All three looked very similar. |
| Bank | B | UIPRO | UIPRO was light and shorter; Impeccable was dark; kit was light. All put text before the main function. UIPRO put secondary functions after the main action; kit put them before. UIPRO's header “Fale” modal was good. |
| Classifieds | C | Impeccable | Most direct; compact ads; only it kept the map visible with the radius bar, while A/B covered the map with the new-group panel on mobile. Best colors/design. |
| Crypto | A | kit-full | All similar palette. UIPRO cut category buttons on mobile; Impeccable overlaid screens. UIPRO/Impeccable had no category scroll; kit did. |
| Luxury | A | kit-full | A/B dark, C light. All product-first. A and C showed one product plus collection link; B showed product then categories. A's design was the most satisfying. |

**Tally: kit-full 3/5, UIPRO 1/5, Impeccable 1/5.**

Defects found:

- **Kit bank:** secondary functions before the primary action, plus text before it.
- **Kit classifieds:** the new-group panel covered the map on mobile; direct and
  compact otherwise.
- **UIPRO crypto:** category buttons cut off on mobile and no scroll affordance.
- **Impeccable crypto:** screens overlapped, hiding background content on mobile
  and desktop.
- **Impeccable classifieds:** covered the map with the new-group panel on mobile.
- **Cross-cutting:** gas pages were nearly identical; crypto shared the same
  palette; the kit wins 3/5 but not by visual differentiation alone.

The review is single-reviewer and one run per cell. It supports “competitive and
often preferred”, not “universally better”.

## Files

- Records: `project/measurements/eval-runs-design-matrix.jsonl`
- Layout recheck: `project/measurements/design-matrix-layout-recheck.json`
- Outputs: `review-design-matrix/*/*.html` (local, gitignored)
- Gallery builder: `evals/build-design-matrix-gallery.mjs`
