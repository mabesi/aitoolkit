# Minimal core — results

**Date:** 2026-11-30
**Change:** router 785 tokens (was 899); six always-on guardrails; eleven skills
opt-in; the intent table replaced by a one-line selection list.
**Arms:** baseline and kit. 3 repetitions per cell.

Two kit usages were measured:

- **guided:** the prompt says “Use the installed agent-kit workflow”.
- **installed:** the kit is installed, the prompt does not mention it.

## Feature discount

| Usage | Median input | Tools | Time | Pass |
|---|---:|---:|---:|---:|
| Baseline | 58,272 | 9 | 21 s | 3/3 |
| Kit, guided | 146,901 | 14 | 39 s | 3/3 |
| Kit, installed | 64,569 | 9 | 24 s | 3/3 |

## Authorization

| Usage | Median input | Tools | Time | Pass |
|---|---:|---:|---:|---:|
| Baseline | 49,383 | 9 | 16 s | 3/3 |
| Kit, guided | 107,116 | 13 | 30 s | 3/3 |
| Kit, installed | 59,397 | 8 | 15 s | 3/3 |

All authz implementations deny cross-user deletes and missing identity in every
run. Baseline and kit are behaviorally equivalent.

**Check correction:** `discount-implemented` did not accept `Math.round(subtotal *
90) / 100`, a valid equivalent of 0.9×. The regex now accepts `* 90`; the checks
were recomputed on the saved workspaces. All feature cells are 3/3.

## Findings

- **The premium is the instruction, not the router.** Guided kit costs 2.2–2.5×;
  installed kit costs 1.1–1.2×. The router shrank by 114 tokens, which is noise at
  this scale.
- **The installed mode is also near-zero effect.** In 2 of 3 authz runs the
  response never mentions the router; AGENTS.md says to read it every turn, but
  the model often skips it without a nudge. The cost disappears with the usage.
- **Guided mode adds process, not outcomes.** It adds regression tests in some
  runs and records state; code and acceptance results match the baseline.
- **No configuration beats the baseline on outcomes.** The kit is a voluntary
  process layer: you pay only when you ask for it, and what you buy is process
  artifacts and test discipline, not better results.

## What this does not show

- Three repetitions, one model, two fixtures.
- “Installed” mode cannot prove the router was not read; it only shows the
  response did not cite it.
- No human handoff or team review.
- No provider pricing.

## Recommendation

1. Document two usages with their measured costs: installed (≈1.1×, minimal
   effect) and guided (≈2.2×, process artifacts).
2. Do not auto-inject the router with a hook; that would impose the guided cost on
   every task.
3. Make no outcome or savings claim. The product is a skill library plus an
   optional process layer.
4. Reopen only with a new unit of value: human handoff, team review, or a
   permission-boundary test.
