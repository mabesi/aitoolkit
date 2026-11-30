# Design fix — bank and classifieds

**Date:** 2026-11-30
**Trigger:** final matrix review. Kit bank put secondary actions before the main
task; kit classifieds covered the map with the new-group card on mobile.
**Rule:** primary before secondary/copy; overlays preserve map/editor context.
D-031.

## Results

| Task | Version | Input | Output | Tools | Time | Layout |
|---|---|---:|---:|---:|---:|---|
| Bank | old kit | 85,201 | 26,669 | 5 | 11 min | pass |
| Bank | new kit | 134,013 | 44,100 | 30 | 14 min | **fail** |
| Classifieds | old kit | 213,960 | 60,722 | 95 | 30 min | pass |
| Classifieds | new kit | 168,709 | 44,531 | 12 | 19 min | pass |

## Bank

The new page is lighter and shorter than the old matrix output, but the simulator
still sits below a hero headline and lede. That is a landing page with a tool, not
a task-first page; the rule did not change the hero because the brief allows
presentation copy. The new page also fails the 320/390 check on “Filiais por
cidade” with no visible affordance.

The bank was not fixed. It needs a brief that explicitly limits the pre-simulator
copy and places secondary functions after the result, or accepts that this surface
is a landing page.

## Classifieds

The new page passes 320/390 and is much cheaper than the old matrix output. It
uses a bottom sheet with a grab handle for group details, preserving the map
context instead of replacing it with a large panel. The full-screen map remains
the main surface; the map is not reduced to a small box.

This matches the maintainer's correction: the full-screen map was better; the
card should be smaller/movable, not the map. D-031 now says that explicitly.

## Limits

- One run per side; no confidence interval.
- The bank is still a landing page with hero copy; this may be a brief decision,
  not a code defect.
- Visual convergence across gas/crypto is still open.
- Gallery: `review-design-fix/index.html` (local).
