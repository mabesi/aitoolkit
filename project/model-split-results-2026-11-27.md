# Model split probe — results

**Date:** 2026-11-27
**Purpose:** test whether the kit distinguishes a single-purpose utility, a
multi-function task app, and a message/campaign app.
**Protocol:** one kit-full run per prompt, same wrapper, page + 320/390 layout
check. **Result:** radiology and jazz matched the model directly; the compressor
needed a two-step brief and then matched it. **Approved by the maintainer**, on
desktop and mobile, including the one-shot vs two-step comparison.

## Prompts

1. “Crie um app de compactação de arquivos.” — expected single-purpose utility.
2. “Crie um app para uma clínica de radiologia.” — expected multi-function task.
3. “Crie um app de divulgação de um evento musical de Jazz.” — expected message.

## First pass

| Case | Input | Output | Tools | Duration | Layout | Model check |
|---|---:|---:|---:|---:|---|---|
| File compressor, first | 68,970 | 24,429 | 2 | 7 min | pass | **fail** |
| File compressor, rerun | 73,699 | 20,108 | 2 | 7 min | pass | **fail** |
| File compressor, two-step | 65,637 | 15,896 | 13 | 9 min | pass | **pass** |
| Radiology clinic | 120,238 | 37,437 | 19 | 16 min | pass | pass |
| Jazz event | 76,356 | 26,558 | 4 | 9 min | pass | pass |

### Compressor — failed

The page opens with a topbar and a hero headline, then the dropzone. It also adds
History and Plans (paid subscription) screens. That is a commercial SaaS shape,
not a single-purpose utility. The expected default was the action: a large
“Selecionar arquivos” / drop area, with no header, no hero, and no pricing.

The rerun after adding “tool nouns default to single-purpose; no header/plans”
still produced the topbar, hero, and Plans. The rule was present but not applied.
The one-shot prompt let the model assume a commercial product.

### Two-step compressor — passed

The brief answered: personal tool, no account or plans; first screen only the
action and minimal adjustments. The page starts with the dropzone, then level and
compress action; no header, hero, history, pricing, or plans. It passes 320/390.

It used 65.6k input / 15.9k output / 13 tools / 9 min — slightly cheaper in tokens
than the one-shot, with more tools and two more minutes. The model shape is now
correct.

### Radiology — type passed, role unverified

The page is a patient app with a header, greeting, next exam, quick actions
(Agendar, Laudos), exam list, and profile. The main function is first, the header
is useful, and the hierarchy is multi-function. It silently assumes the patient
role; the prompt did not specify staff versus patient. The model type is right;
the role still needs a brief.

### Jazz — passed

The page opens with the event identity, dates, venue, hero copy, lineup, program,
and tickets. Text and hero are appropriate because this is a message/campaign
model, not a task app.

## Rule change after the failure

A tool noun — compress, scan, convert, calculate — now defaults to the
single-purpose shape unless the brief says product or service. The skill also
states no header and no pricing/plans for that shape, with the brief able to
override. The compressor rerun still failed; the default was present but not
applied in a one-shot prompt. The two-step brief then produced the correct
single-purpose shape.

## Review

The maintainer approved all three examples on desktop and mobile. The two-step
compressor is the accepted version; the one-shot remains as the failure case.
The design loop for these three model types is closed.

## Limits

- One run per prompt; no confidence interval.
- The one-shot compressor failed; the two-step compressor passed and is the
  accepted version.
- The radiology role is an assumption, not confirmed by the prompt.
- The layout probe checks overflow, not hierarchy or visual quality.
- No public claim.

## Files

- Records: `project/measurements/eval-runs-model-split.jsonl`
- Main gallery: `review-model-split/index.html`
- Compressor comparison: `review-model-split/compressor-ab.html`
- Outputs: `review-model-split/*.html`
