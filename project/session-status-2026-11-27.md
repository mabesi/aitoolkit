# Session status — 2026-11-27

**Purpose:** handoff after the autonomous design and release-readiness work.
**Updated:** 2026-11-30 — final design matrix reviewed.
No publication or public claim was made.

## Design loop

### Classifieds v4 (approved)

- Home has a “Meus Grupos” shortcut to a separate management page; the home list
  is “Grupos que participo”.
- Four bottom tabs, Criar/Buscar in the content, radius range slider, compact ad
  rows, contextual moderation.
- 167.6k input / 43.9k output / 24 tools / 19 min; 320/390 passes.
- The home starts directly on the “Meus Grupos” shortcut; no page head.
- Approved by the maintainer. D-028: the default is model-dependent — task apps
  open on the action; campaign/landing pages open on the message.
- Gallery: `review-kit-ab/classifieds-brief-v4/index.html`.

### Crypto

- The visual brief produced a dark cyberpunk page (`#07090a`) with search first
  and no hero copy.
- The horizontal-scroll validation rule fixed the category strip: the rerun
  passes 320/390.
- Brief before rule: 190.1k / 49.8k / 75 tools / 22 min, layout fail.
- Brief after rule: 200.5k / 47.5k / 65 tools / 20 min, layout pass.
- Approved by the maintainer.
- Gallery: `review-kit-ab/crypto-scroll/index.html`.

## Behavior probe

19/19 text cases passed: intent routing, no edits on review/security, a real bug
fix, and 12 varied design openings with three directions each. One calculator
answer leaked a preamble; the rest were clean.

Records: `project/measurements/eval-runs-behavior-probe.jsonl`.
Results: `project/behavior-probe-results-2026-11-26.md`.

## Model split

Approved on desktop and mobile: two-step compressor, radiology, and jazz. The
two-step compressor starts on the dropzone with no header, hero, history, or
plans. The design loop for the three model types is closed.

## Final design matrix

Five tasks × three arms, blind review: **kit-full 3/5, UIPRO 1/5, Impeccable
1/5**. Kit won gas, crypto, and luxury; UIPRO won bank; Impeccable won
classifieds. Kit was cheapest/fastest and passed all layout rechecks, but bank
secondary actions came before the main task and the classifieds new-group panel
covered the map on mobile. Do not claim universal design superiority. D-030.
Results: `project/design-matrix-results-2026-11-30.md`; gallery:
`review-design-matrix/index.html`.

## Release readiness

- `npm pack --dry-run`: 28 files, 163.5 kB; no `project/`, `tests/`, `evals/`,
  `specs/`, or review material.
- Clean install in `/tmp/opencode/ak-install-check`: init works; doctor 0 errors;
  after `--apply-permissions`, doctor 0 errors/0 warnings.
- `npm test`: 69/69.
- Package remains private, version `0.0.0`; no tag, publish, or visibility change.
- Details: `project/release-readiness-2026-11-27.md`.

## Pending

1. Run the full five-task design matrix with competitor arms.
2. Run the engineering matrix (ECC, GSD, SuperPowers, baseline) with quality and
   cost-per-accepted-task gates.
3. Second reviewer for the design claim.
4. Revalidate npm name, account, 2FA, and trusted publishing before release.

## Current limits

- One run per side and task; no confidence interval.
- Text/visual review is single-reviewer.
- No public savings, quality, or compatibility claim is supported yet.
