# Design round 2 — aligned brief

**Status:** protocol defined 2026-11-26; runs in flight.
**Purpose:** test whether an aligned brief fixes the defects found in round 1
without changing the comparison: same brief, same wrapper, one arm-specific
skill invocation.

## Why round 2

Round 1 used one-shot prompts. The maintainer's blind review found that the gas
and bank prompts were ambiguous: the gas app could be read as a customer app, and
the bank site led with institutional copy instead of the loan simulator. The review
also found clipped filter chips with a hidden scrollbar, text-first first screens,
oversized cards, and a repeated cream/black/green palette.

Round 2 keeps two tasks — gas and bank — because they carried the ambiguity. It
replaces the original prompt with an interview-derived brief.

## Interview output

The interview was conducted in conversation with the maintainer on 2026-11-26.
No separate scripted questionnaire was run; the answers below are the recorded
decision, not an inference from the model.

| Question | Gas depot | Bank site |
|---|---|---|
| Who is the primary user? | Depot staff, not the end customer | Employee of a partner company considering a payroll loan |
| Why did they open it? | Resolve the next order: approve, dispatch, deliver, payment | Simulate a loan and see a plausible installment |
| What is the first screen? | Order queue, mobile-first | Simulator in the first fold, desktop and mobile |
| What is secondary? | Search, status counts, refresh | Existing loans, branches, partner companies, trust |
| What tone? | Utilitarian, direct, dense but scannable | Trustworthy, clear, financial |
| What must not happen? | Hero, institutional copy, decorative KPIs | Institutional hero occupying the first fold |

The exact brief and wrapper are in `evals/design-personal-round2.mjs`. The brief
is identical for every arm. The only difference is the activation line already
used in round 1:

```text
Invoke the skill tool with id "<skill-id>" before writing.
```

## Automated layout check

`evals/check-layout.mjs` opens each page in headless Chrome at 320×844 and
390×844 and fails on:

- unintended page-level horizontal scroll;
- controls, text, or links positioned outside the viewport;
- text clipped by an overflow-hidden container without an ellipsis;
- a horizontal scroller with no visible affordance (mask, arrow control, or
  visible scrollbar).

The check treats a partially visible chip as **not** an affordance. That matches
the round 1 finding: a clipped chip did not tell the reviewer that the row
scrolled.

The check is deliberately mechanical. It does not judge hierarchy, taste, or
whether the first screen delivers the outcome. The maintainer's blind review
remains the quality gate.

## Runs

| Task | Arms | Output |
|---|---|---|
| Gas depot | kit-full, Impeccable, UIPRO | `review-personal/round2/personal-gas-depot-r2/` |
| Bank site | kit-full, Impeccable, UIPRO | `review-personal/round2/personal-bank-site-r2/` |

Records: `project/measurements/eval-runs-personal-round2.jsonl`.
Gallery: `review-personal/round2/index.html` (local, gitignored).
Mapping stays sealed until the maintainer records picks.

## Limits

- One run per arm and task; no confidence interval.
- The brief removes role ambiguity but still encodes the maintainer's taste.
- The automated check can fail a page that is visually acceptable, or pass a page
  with a discoverability problem the rule does not encode. Read the detail.
- No public design claim until the maintainer's review is recorded, and a second
  reviewer or a single-reviewer label is added.
