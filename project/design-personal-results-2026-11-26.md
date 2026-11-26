# Personal design review — results

**Date:** 2026-11-26.
**Status:** 15 cases generated. **14 completed; 1 timed out after producing the
page.** The user's blind perceptual review is pending. **No quality claim.**
**Records:** `project/measurements/eval-runs-personal-design.jsonl`.
**Gallery:** `review-personal/index.html` (local, gitignored).
**Mapping:** `review-personal/mapping.json` — sealed until scoring is complete.

## Protocol

- Five prompts from the maintainer, preserved verbatim in
  `project/design-personal-review-prompts.md`.
- Shared wrapper: self-contained HTML, mock data, PT-BR/BRL, responsive,
  no external assets, stop condition.
- Same product brief for all arms; one arm-specific skill invocation line:
  `ak-design`, `impeccable`, `ui-ux-pro-max`.
- One run per task and arm; same model (`opencode-go/deepseek-v4.1-flash`) and
  runtime (OpenCode 2.4.0).
- Isolated config per arm; no host skills.
- Blind gallery labels A/B/C; mapping sealed.

## Activation

All 14 completed runs loaded their expected skill. The timed-out run also loaded
`impeccable` and produced a 161 KB page before the process ended.

The first attempt with only the generic wrapper did **not** activate Impeccable
or UIPRO (`skillCalls: []`). The explicit per-arm invocation is therefore part of
the valid protocol. Evidence: `eval-runs-personal-preflight.jsonl`.

## Per task

Times are minutes. The classifieds Impeccable run timed out after producing the
page.

| Task | Kit input | Kit min | UIPRO input | UIPRO min | Impeccable input | Impeccable min |
|---|---:|---:|---:|---:|---:|---:|
| Gas depot app | 134,907 | 16.3 | 122,819 | 12.7 | 262,778 | 29.0 |
| Bank site | 107,369 | 9.1 | 101,200 | 10.7 | 187,356 | 21.7 |
| Geofenced classifieds | 139,792 | 14.5 | 284,792 | 36.5 | 293,753 | 32.6 (timeout) |
| Crypto marketplace | 113,227 | 12.7 | 167,163 | 21.7 | 287,035 | 35.3 |
| Luxury store | 151,237 | 16.6 | 180,186 | 20.5 | 273,798 | 40.0 |

## Medians

| Metric | Kit-full | UIPRO | Impeccable |
|---|---:|---:|---:|
| Input | **134,907** | 167,163 | 273,798 |
| Output | **37,289** | 56,027 | 74,862 |
| Tools | **14** | 57 | 110 |
| Duration | **14.5 min** | 20.5 min | 32.6 min |

- Kit vs Impeccable: input **−50.7%**, output −50.2%, tools −87.3%, duration
  **−55.5%**.
- Kit vs UIPRO: input **−19.3%**, output −33.4%, tools −75.4%, duration
  **−29.3%**.
- UIPRO beat the kit on the gas-depot and bank-site tasks by a small margin; the
  kit won on the classifieds, crypto, and luxury tasks.
- Impeccable was the most expensive and slowest on every task, and hit the only
  timeout.

## What this does and does not show

It shows the kit is the **most consistent** and, on median, the cheapest and
fastest arm across five different design surfaces. It does not show that the kit
is the best design: that is the user's blind review.

The design tools sometimes produced larger, more elaborate pages; the kit's
pages are generally smaller and more direct. Whether that is better is a product
judgment, not a token count.

## Caveats

- One run per task and arm; no confidence interval.
- Large, open-ended prompts; the model is stochastic.
- The timeout case produced a page and passed the file check, but the process
  did not exit; treat it as a reliability flag.
- No provider pricing; tokens are not cost.
- The quality review is single-reviewer (the user) and perceptual; a public claim
  still needs a second reviewer or must be labeled single-reviewer.

## Next

1. Open `review-personal/index.html`, view each task's A/B/C at desktop and
   mobile.
2. Fill `review-personal/score-sheet.md` without opening `mapping.json`.
3. Unblind after scoring; decide whether the kit's design is competitive and
   whether the lite rule should change.
4. If the result is positive, repeat with a second reviewer; if negative, iterate
   on `ak-design` before any claim.
