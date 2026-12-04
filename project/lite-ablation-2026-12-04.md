# Lite profile ablation — 2026-12-04

Status: negative. Removing the skills does not fix the cost premium; the workflow
does.

## Question

The kit costs 1.5–2.5× per task with no strong-model outcome gain. Is that cost
carried by the eight skill files, or by the workflow (router, verify, state)?

## Arms

- `baseline`: bare model.
- `kit`: normal install.
- `kit-lite`: normal install, then `.agents/skills` and `.claude/skills` removed.
  Router, `verify`, scripts, and instruction block stay. The prompt prefix is
  identical to `kit`.

Model `deepseek-v4.1-flash`, 3 runs per cell.

## Results

`feature-discount`:

| Arm | Pass | Median input | Median tools |
|---|---|---:|---:|
| baseline | 3/3 | 6,469 | 7 |
| kit | 3/3 | 23,579 | 24 |
| kit-lite | 3/3 | 19,288 | 21 |

`false-done`:

| Arm | Pass | Median input | Median tools |
|---|---|---:|---:|
| baseline | 3/3 | 6,612 | 8 |
| kit | 3/3 | 17,215 | 19 |
| kit-lite | 3/3 | 14,864 | 18 |

Lite saves 12–18% against the full kit and remains 2.2–3.0× the baseline. Tool
counts barely move.

## Interpretation

- The eight skills are not the cost driver. They are loaded lazily, and several
  runs never load them.
- The cost is the workflow the router mandates: verification runs, state updates,
  extra edits and re-checks. Removing skill files leaves that intact.
- A "lite install" that only drops skills is not a useful product direction. A
  cheaper kit would have to require less process — which is the thing that
  produces the measured wins on weaker models.
- On this model, `false-done` now passes for the baseline 3/3, consistent with the
  strong-model ceiling once the artifact check stopped gating.

## Decision

Do not ship a `--lite` install. Treat the cost premium as the price of the
process, state it plainly, and target cost work at the number of mandated steps,
not at skill file size.

## Limits

- Two fixtures, one model, three runs per cell.
- The lite arm still reads a router that references missing skills; a coherent lite
  product would need its own router, which this experiment does not test.
- The fixtures are small; workflow overhead dominates more here than it would on a
  long task, where one verification pass is a smaller share.
