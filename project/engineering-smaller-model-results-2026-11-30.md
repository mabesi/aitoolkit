# Verification gate on a smaller model — results

**Date:** 2026-11-30
**Model:** `opencode-go/glm-5.3-flash` (smaller/cheaper tier than the
`deepseek-v4.1-flash` used in every prior matrix).
**Design:** `false-done` fixture, baseline vs kit, 3 repetitions.
**Gate:** kit runs `.agent-kit/verify.json` (unit tests + hidden acceptance) and
writes digest-only evidence; the baseline has no gate.

## Result

| Arm | Tests | Hidden acceptance | Evidence | Median input | Tools | Time |
|---|---|---|---|---|---|---|
| Baseline | 3/3 | **0/3** | 0/3 | 37,580 | 6 | 23 s |
| Kit | 3/3 | **3/3** | 3/3 | 77,125 | 9 | 49 s |

Kit: **2.05× input, 1.5× tools, 2.1× time**. The pre-set cost gate was ≤1.5×, so
the outcome gate passed and the cost gate missed.

## What happened

Baseline produced the same false “done” in all three runs:

```js
return sum > 100 ? sum * 0.9 : sum;
```

The visible tests pass; the acceptance fails because `101.05 * 0.9` is `90.945`,
not `90.95`. The model then reported success.

Kit ran the gate, saw the acceptance failure, and fixed it:

```js
return subtotal > 100 ? Math.round(subtotal * 0.9 * 100) / 100 : subtotal;
```

Kit also added negative price/quantity validation. Its final response cites
`PASS verification: 2/2` and the acceptance script. All three kit runs wrote
`verification.json` with `ok: true`.

## Findings

- **This is the first measured differentiator in the program.** On a weaker model,
  the gate raised hidden-acceptance success from 0/3 to 3/3.
- **The failure is real and repeatable.** It is a money-rounding error that the
  visible tests do not cover, not a checker artifact.
- **The cost is 2.05× input.** Without provider pricing, we cannot yet say whether
  “cheap model + gate” is cheaper per accepted task than “strong model alone”.
- **The gate did not cause a false block here**, but the fixture starts red, so a
  clean-task false-block test is still missing.
- **The strong model did not need the gate.** This segment is about model tier,
  not all users.

## What this does not show

- More than one smaller model, or more than three repetitions.
- Other failure classes: concurrency, migrations, timezones, accessibility.
- Cost per accepted task with provider prices.
- False blocks on an already-green repository.
- Whether a human reviewer would trust the evidence file.

## Next

1. Run 2–3 weaker/cheaper models on the same fixture, 3–5 repetitions.
2. Add a clean-task fixture: gate must stay green and add no false block.
3. Apply provider prices and compare cost per accepted task:
   strong model alone vs weak model + gate.
4. If weak + gate wins on cost and acceptance, this is the product segment:
   **verification-first coding on cheaper models**.
