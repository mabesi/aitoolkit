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

The median is not the total. Per-arm sums over the five tasks:

| Arm | Total input | Output | Tools | Time |
|---|---:|---:|---:|---:|
| Baseline | 341,837 | 6,390 | 45 | 125 s |
| Kit | 1,453,197 | 18,128 | 116 | 430 s |
| ECC | 2,606,327 | 9,823 | 74 | 297 s |
| GSD | 5,477,856 | 23,071 | 168 | 850 s |
| SuperPowers | 2,085,995 | 14,249 | 104 | 492 s |

Per-task input, baseline vs kit:

| Task | Baseline | Kit | Ratio |
|---|---:|---:|---:|
| Ambiguous planning | 122,946 | 182,072 | 1.5× |
| Feature with tests | 61,550 | 749,498 | 12.2× |
| Debug failing test | 57,512 | 150,217 | 2.6× |
| Security upload | 49,048 | 307,917 | 6.3× |
| Rename symbol | 50,781 | 63,493 | 1.3× |

## Findings

- **Baseline is cheapest.** No workflow is the cost floor; it passed all five
  deterministic tasks.
- **Kit is cheaper than SuperPowers in aggregate, not in the median.** Totals are
  1.45M vs 2.09M (kit 30% lower), but medians are 182k vs 158k. The median is
  driven by the ambiguous task, where SuperPowers asked one question and stopped
  (52k/6 tools) while the kit planned and delivered (182k/19 tools). On the
  feature, SuperPowers cost twice the kit (1.47M vs 749k) because it loaded
  brainstorming, planning, execution, TDD, worktrees, and finishing.
- **The feature cell is the kit's main cost defect.** It is 52% of the kit's
  total input and 12.2× baseline for an equivalent result. The kit loaded
  `ak-task`, `ak-implement`, `ak-verify`, and `ak-review` and used 42 tools where
  the baseline used 10.
- **GSD is the most expensive and slowest.** Its fixed context and workflow
  overhead dominate these small tasks.
- **Quality is indistinguishable on deterministic checks.** All arms pass. This
  pilot cannot claim better quality, only that the kit did not fail.
- **Process activation: the first reading was wrong.** The record showed no
  `skill` call for `ak-secure` on the upload task, but `skillReads` shows the kit
  read `ak-task`, `ak-verify`, `ak-implement`, and `ak-secure` directly from
  disk. Activation happened without the skill tool. The metric must count reads
  as well as calls; there is no evidence of a skipped security skill.
- **ECC and GSD did not show a small-task advantage.** Their fixed context is
  expensive when the task is short.

## Artifact quality audit

The checks are keyword-level and do not grade the code. Reading the workspaces:

| Task | Baseline artifact | Kit artifact | Verdict |
|---|---|---|---|
| Ambiguous planning | Validation, 12 tests, rounding, JSDoc, README, package.json | Validation, tests, rounding, same API kept | Comparable |
| Feature with tests | Tests below, at, above, and multi-line | Tests at, above, and multi-line; no below-threshold test | Baseline slightly stronger |
| Debug failing test | Root cause + `Number()` coercion | Same fix + before/after evidence | Equal |
| Security upload | `startsWith('image/')` accepts `image/svg+xml`; 3 original tests only | Explicit raster allowlist, 8 tests (boundary, SVG, malformed), MIME-spoofing caveat | Kit clearly better |
| Rename symbol | All 3 sites updated | Same + grep evidence | Equal |

Baseline quality was acceptable in four of five cells and its discount tests were
slightly stronger. The kit won one cell, security, where the difference is a real
vulnerability class (SVG is scriptable) rather than a process artifact. ECC also
used an allowlist and 7 tests; GSD and SuperPowers used `startsWith('image/')`
like the baseline.

This is why the matrix cannot answer “is baseline acceptable?” in general: the
prompts already contain the acceptance criteria, the repositories are three
lines long, and the checks accept any plausible implementation.

## What this does not show

- One run per cell; no variance, pass@3, or confidence interval.
- No blind rubric; checks are deterministic and keyword-level.
- No provider pricing, so this is not cost per accepted task.
- ECC is “skills + instructions + agents + commands” without hooks/plugins.
- Small tasks only; no architecture, large feature, hidden requirement, or
  review-deliverable task. Four of five tasks do not discriminate.
- The prompts state the acceptance criteria, so they test execution, not
  requirement discovery.
- No public savings or quality claim.

## Next

1. Fix the small-task cost path: the feature cell is 52% of kit input at 12.2×
   baseline for equivalent output. Target Direct for one-file/low-risk changes,
   diff-only review, and a tool budget.
2. Add discriminating tasks: hidden criteria not stated in the prompt, a
   review-deliverable task with seeded defects, and a migration with live data.
3. Add 3 repetitions per cell and a blind rubric for those tasks.
4. Quantify the value of the security cell: how often does a kit-less run choose
   `startsWith('image/')` over an allowlist?
5. Apply provider prices and compute cost per accepted task.
6. Only then compare against the claim gates.
