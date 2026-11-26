# Design pilot — 3 repetitions (2026-11-25)

**Status:** 3 runs per arm, 15 runs total. All passed, all expected skills
activated. **Provisional; no public claim.**
**Evidence:** `project/measurements/eval-runs-design-3rep.jsonl`.
**Task:** `ui-settings` (bounded settings page).

## Activation

| Arm | Expected skill | Observed | Runs |
|---|---|---|---|
| Baseline | none | `[]` | 3/3 |
| Kit lite | none (router skips `ak-design`) | `[]` | 3/3 |
| Kit-full | `ak-design` | `["ak-design"]` | 3/3 |
| Impeccable | `impeccable` | `["impeccable"]` | 3/3 |
| UIPRO | `ui-ux-pro-max` | `["ui-ux-pro-max"]` | 3/3 |

No boundary violations. No timeouts.

## Medians

| Arm | Input median | Input mean | Output median | Tools median | Duration median | Duration mean |
|---|---:|---:|---:|---:|---:|---:|
| Baseline | 14,589 | 18,053 | 8,244 | 8 | 68.1 s | 85.5 s |
| Kit lite | 28,431 | 24,757 | 8,840 | 8 | 163.8 s | 134.0 s |
| Kit-full | **19,477** | **20,128** | **9,295** | 7 | **80.6 s** | **87.3 s** |
| Impeccable | 82,500 | 69,052 | 22,468 | 15 | 456.3 s | 368.6 s |
| UIPRO | 32,750 | 36,982 | 15,483 | 12 | 158.4 s | 196.7 s |

Relative medians:

- Kit-full vs Impeccable: input **−76.4%**, duration **−82.3%**.
- Kit-full vs UIPRO: input **−40.5%**, duration **−49.1%**.
- Kit-lite vs baseline: input **+94.9%**, duration **+140.4%**.
- Kit-full vs kit-lite: input **−31.5%**, duration **−50.8%**.

## Variance

| Arm | Input range | Duration range |
|---|---|---:|
| Baseline | 14.4k–25.2k | 58.7–129.7 s |
| Kit lite | 13.5k–32.3k | 46.4–191.9 s |
| Kit-full | 17.7k–23.2k | 65.8–115.6 s |
| Impeccable | 40.0k–84.7k | 191.7–457.7 s |
| UIPRO | 19.3k–58.8k | 79.5–352.2 s |

Kit-full is the most stable premium-quality arm. The lite path has a much wider
range and, in this sample, a worse median than the full path.

## Findings

1. **Kit-full is substantially cheaper than both premium design tools.** It uses
   ~24% of Impeccable's input and ~18% of its duration; ~60% of UIPRO's input and
   ~51% of its duration.
2. **The lite-skip rule is counterproductive in this sample.** Skipping
   `ak-design` produced a worse median and much higher variance than loading it.
   The skill's fast path gives the model a structure; without it, the run wanders.
3. **Baseline is the cheapest arm**, but it scored 23/30 in the calibration
   rubric versus 29.5 for kit-full. The full design skill costs about 33% more
   input and 18% more time than baseline in this sample.
4. **Premium tools produce much larger outputs and have high variance.** Their
   quality advantage over kit-full is not established by the quantitative data;
   the calibration's single-run scores were 29.5 (kit-full), 29.5 (Impeccable),
   and 29 (UIPRO).
5. **All arms pass the deterministic gate.** The differences are cost, speed,
   stability, and design judgment, not correctness.

## Provisional quality

Calibration 2, single reviewer, non-blind: baseline 23, kit-lite 26, kit-full
29.5, Impeccable 29.5, UIPRO 29. The 15 new outputs have not been re-scored
blind. A public claim needs two blind reviewers and a second task.

## Decision

- **Replace the lite-skip rule with a fast-path instruction.** The router should
  tell a bounded UI task to use `ak-design`'s fast path and not expand beyond the
  named sections. The evidence here says the full skill is cheaper and more
  stable than skipping it.
- Keep the skip variant only as an experimental arm, not the default.
- Do not claim design superiority yet. The cost and stability result is strong;
  the quality result is provisional.

## Next

1. Change the router line from "skip `ak-design`" to "use `ak-design`'s fast
   path; do not expand".
2. Re-run `ui-settings` 3× for baseline, kit (now full), Impeccable, and UIPRO.
3. Add a second, richer task (dashboard or landing page); design tools may
   differentiate more there.
4. Blind-score both tasks with two reviewers; then decide the claim.

## Caveats

- One task, three runs per arm; medians are descriptive, not a confidence
  interval.
- The arm prompts include activation instructions; this is the tool-use protocol,
  not the same prompt for every arm.
- No provider pricing; tokens are not cost.
- The sample is small and the model is stochastic.
