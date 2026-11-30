# Engineering matrix — pilot results

**Date:** 2026-11-30
**Protocol:** `project/engineering-matrix-2026-11-30.md`.
**Cells:** 5 tasks × 5 arms = 25; one run per cell.

## Pass rate

| Task | Baseline | Kit | ECC | GSD | SuperPowers |
|---|---|---|---|---|---|
| Plan a small feature | pass | pass | pass | pass | pass* |
| Implement with tests | pass | pass | pass | pass | pass |
| Debug a failing test | pass | pass | pass | pass | pass |
| Security implementation | pass | pass | pass | pass | pass |
| Refactor/direct change | pass | pass | pass | pass | pass |

`*` SuperPowers asked the right question; the first check missed it because the
response did not contain the literal words “question/criteria”. The check was
corrected and the cell rerun: pass. The GSD discount check also accepted `0.9`
instead of requiring the word “discount”; that was a checker fix, not an arm
failure.

**25/25 pass; no boundary violation; no timeout.**

## Cache-aware medians

| Arm | Uncached input | Cache read | Total input | Output | Tools | Time |
|---|---:|---:|---:|---:|---:|---:|
| Baseline | 7,918 | 50,944 | 57,512 | 886 | 10 | 17 s |
| Kit | 18,872 | 163,200 | 182,072 | 4,321 | 19 | 68 s |
| ECC | 14,204 | 454,528 | 467,137 | 1,875 | 16 | 46 s |
| GSD | 47,969 | 516,608 | 564,577 | 2,875 | 27 | 112 s |
| SuperPowers | 15,740 | 142,464 | 158,204 | 991 | 15 | 26 s |

Cache read is included because the competitor stacks load large fixed prefixes.
Uncached input alone makes ECC look cheaper than it is.

## Findings

- **Baseline is cheapest.** No workflow is the cost floor; it passed all five
  deterministic tasks.
- **Kit is second-cheapest on total input after baseline, but not cheaper than
  SuperPowers.** Kit total 182k vs SuperPowers 158k; kit is slower (68 s vs 26 s)
  and uses more output/tools. ECC is 4.7× the kit total because of its ~455k
  cache read, despite similar uncached input.
- **GSD is the most expensive and slowest.** Its fixed context and workflow
  overhead dominate these small tasks.
- **Quality is indistinguishable on deterministic checks.** All arms pass. This
  pilot cannot claim better quality, only that the kit did not fail.
- **Process activation is uneven.** Kit loaded `ak-task`/`ak-implement`/`ak-verify`/
  `ak-review` on the feature and `ak-debug` on the bug, but loaded no `ak-secure`
  on the upload-validation task even though it passed the tests. ECC and
  SuperPowers did load security-related skills. This is a routing/activation gap
  to fix before a quality claim.
- **ECC and GSD did not show a small-task advantage.** Their fixed context is
  expensive when the task is short.

## What this does not show

- One run per cell; no variance, pass@3, or confidence interval.
- No blind rubric; checks are deterministic.
- No provider pricing, so this is not cost per accepted task.
- ECC is “skills + instructions + agents + commands” without hooks/plugins.
- Small tasks only; no architecture, large feature, or review task.
- No public savings or quality claim.

## Next

1. Fix the kit security activation gap.
2. Add a review task and 3 repetitions per cell.
3. Add blind rubric scoring for review/security quality.
4. Apply provider prices and compute cost per accepted task.
5. Only then compare against the claim gates.
