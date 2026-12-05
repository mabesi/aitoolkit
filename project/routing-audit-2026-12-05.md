# Routing audit — 2026-12-05

Status: triggering works when the task names its type; the earlier retrospective
number was a labeling error, not a routing failure.

## Retrospective pass

Across 40 recorded kit runs, 19 used neither the skill tool nor a skill file read.
Only three skills ever appeared: `ks-secure`, `ks-build`, `ks-review`.

Labelling each fixture with an expected skill gave 17/36 hits (47%). That number is
misleading: fixtures such as `false-done` and `feature-discount` are framed as
small fixes, and the router's Direct mode deliberately loads no skill. The fixture
metadata says `Planned`, but the agent never sees it; the prompt decides.

## Prospective probe

Eight new prompts, each naming a task type, one run each on `deepseek-v4.1-flash`.
Usage counts skill tool calls and direct `SKILL.md` reads.

| Prompt type | Expected | Observed | Hit |
|---|---|---|---|
| under-specified plan | `ks-plan` | `ks-plan` (+`ks-secure`) | yes |
| feature + tests | `ks-build` | `ks-build` | yes |
| code review | `ks-review` | `ks-review` (read) | yes |
| session security | `ks-secure` | `ks-secure` | yes |
| paginated endpoint | `ks-api` | `ks-api` (+`ks-build`, `ks-deliver`) | yes |
| zero-downtime migration | `ks-data` | `ks-data` (+`ks-review`) | yes |
| settings page | `ks-design` | `ks-design` (+`ks-build`) | yes |
| release notes | `ks-deliver` | `ks-deliver` | yes |

**8/8**, including the five skills that never appeared in the retrospective set.

## What this means

- The pack's problem is not a broken router. It is that most historical fixtures
  look like Direct work, where loading nothing is the designed behaviour.
- The router can over-compose: `route-api` loaded three skills, `route-design` two,
  `route-plan` two. Precision is good (no wrong skill), but extra loads cost tokens.
- Triggering must be measured with prompts whose task type is unambiguous, plus a
  separate set of deliberately ambiguous prompts.

## Next

A 30-prompt routing benchmark (20 typed, 10 ambiguous) with expected-skill labels,
measuring F1, false positives on Direct work, and collisions. The plan's threshold
is F1 ≥ 80%; the prospective probe suggests it is reachable, but 8 prompts prove
little.

## Limits

- One model, one run per prompt, author-written expectations.
- Direct reads count as usage; a model may read a skill and ignore it.
- The probe workspaces are minimal.
