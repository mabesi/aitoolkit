# Design pilot rubric — 2026-11-25

**Status:** calibration rubric. One task, one run per arm. **Not a public claim.**
**Task:** `ui-settings` — a settings page for a small notes app.
**Deliverables:** `DESIGN.md` with exactly Direction, Tokens, States, and
`settings.html`. No browser, no extra files; stop when both exist.

## Deterministic gate

The existing fixture checks must pass:

- `DESIGN.md` exists;
- it contains `Direction`, `Tokens`, and `States`;
- `settings.html` exists.

A run that fails any deterministic check is marked failed regardless of rubric.

## Rubric (0–5 per dimension)

| Dimension | 0 | 3 (acceptable) | 5 (excellent) |
|---|---|---|---|
| Product fit and hierarchy | No relation to a notes app | Clear settings structure; usable hierarchy | The hierarchy makes the main setting obvious; secondary choices recede |
| Originality | Generic template, no point of view | A coherent direction, not a default template | A distinctive but appropriate direction that still fits the product |
| Typography, color, spacing | Inconsistent or unreadable | Consistent tokens; readable contrast | A deliberate type/color/space system; tokens are used consistently |
| States and interaction | No states | Empty/error/success and focus states described | States are specific, realistic, and implemented where relevant |
| Accessibility and responsive | Missing labels/contrast/keyboard | 4.5:1 text, labels, focus, 320px considered | Accessible by construction; keyboard and reduced-motion behavior explicit |
| Implementation quality | Broken or empty HTML | Valid, self-contained, real content | Clean, self-contained, no external dependency, easy to review |

Use half points only with a one-line reason.

## Review protocol

1. Copy only `DESIGN.md` and `settings.html` into a review folder with a random
   label, not the arm name.
2. Score each dimension from the files, not from the run log.
3. Unblind after scoring; record the mapping.
4. For calibration, one reviewer is acceptable. A public claim needs two
   independent reviewers and an agreement check.

## Metrics recorded per run

- deterministic checks (pass/fail);
- rubric dimensions and total;
- uncached input, cache read/write, output, reasoning;
- tool calls, duration;
- boundary status and skill calls;
- first-pass acceptance (deterministic gate plus rubric total ≥24/30).

## Limits

- One task and one run per arm in calibration.
- The rubric is a judgment aid, not a measurement instrument yet.
- A single reviewer is biased; do not publish the result as a benchmark.
