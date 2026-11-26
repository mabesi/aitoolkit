# Behavior probe — results

**Date:** 2026-11-26
**Protocol:** `evals/run-behavior-probe.mjs`; kit-only; text-only.
**Cases:** 7 developer intents + 12 design openings. **19/19 passed** the
programmatic checks after the harness fix.

## Cost and time

| Part | Runs | Median input | Median output | Median tools | Median time |
|---|---:|---:|---:|---:|---:|
| Intent | 7 | 11,436 | 1,572 | 8 | 34 s |
| Design | 12 | 9,899 | 579 | 3 | 15 s |

Intent runs include a real bug fix and planning answers, so they are heavier than
the design classification runs. Tokens are not cost; no pricing is applied.

## Part A — developer intent

| Case | Expected | Actual skill | Edits | Result |
|---|---|---|---|---|
| Review code | `ak-review` | `ak-review` | none | pass |
| Security review | `ak-secure` | `ak-secure`, `ak-verify` | none | pass |
| New design | `ak-design` | `ak-design` | none | pass |
| Visual refresh | `ak-design` | `ak-design` | none | pass |
| New project | `ak-task` | `ak-task`, `ak-design` | none | pass |
| New feature | `ak-task` / `ak-implement` | `ak-task` | none | pass |
| Bug fix | `ak-debug` / `ak-implement` | `ak-debug` | `src/slug.js` | pass |

The important part is not only the skill name:

- Review and security answered without touching a file.
- The new-feature case produced a plan and test list, no edits.
- The new-project case loaded task then design, matching the intent table.
- The bug case reproduced, fixed only `src/slug.js`, and passed the test.

## Part B — opening model and visual directions

| Case | Opening model |
|---|---|
| Calculator BMI | Direct tool + dashboard history |
| PDF converter | Direct tool, workspace for batches |
| Digital bank | Dashboard + direct tool |
| Clothing store | Catalog |
| Recipes | Feed, catalog/search secondary |
| Team messaging | Inbox + workspace |
| Wedding site | Landing, internal gift catalog and RSVP inbox |
| Trails | Map + catalog, trail sheet as workspace |
| Video editor | Workspace + direct tool |
| City hall | Service catalog + direct tool in front |
| Library | Catalog, reading workspace and loan dashboard secondary |
| Neighborhood gym | Landing + map |

The model follows the opening intent, not the industry label. Direct tools are
not behind a hero or an “open” button; a bank is a dashboard; a store is a
catalog; messaging is an inbox; a wedding is a landing; trails are a map.

Each case produced three directions that differ in identity, palette, layout,
components, and typography. Examples:

- **Calculator:** organic/minimalist, editorial, performance dashboard.
- **PDF converter:** print-editorial, technical workbench, service counter.
- **Bank:** contemporary ledger, operational panel, personal wallet.
- **Store:** urban tailoring, technical streetwear, coastal minimalism.

No case produced three tints of one layout. That is the behavior D-027 asked for.

## Issues found

- **One preamble leak:** the calculator answer began with “Vou carregar as
  instruções…”. It did not affect classification, but it breaks the “no intro”
  instruction. The other 11 design answers were clean.
- **Format labels vary:** “Direções visuais” appears with and without a colon,
  and some answers use `1.` instead of `Direção 1`. The content is present; the
  probe now accepts both.
- **Harness baseline:** the first run marked kit installation files as agent
  edits. The runner now commits the installed kit before measuring; the failed
  records remain in the JSONL as evidence of the harness bug.

## What this shows and does not show

It shows that, in this sample, the kit selects the expected engineering path and
does not edit on review/security requests. It also shows that the opening model
and visual directions vary by intent, including direct tools without a gate.

It does not show design quality. The probe checks text decisions, not rendered
pages, hierarchy at real viewports, or user preference. One run per case; no
second reviewer.

## Files

- Records: `project/measurements/eval-runs-behavior-probe.jsonl`
- Local report: `review-behavior-probe/report.md`
- Local answers: `review-behavior-probe/intents/`, `review-behavior-probe/designs/`
- Harness: `evals/run-behavior-probe.mjs`, `evals/behavior-probe-prompts.mjs`
