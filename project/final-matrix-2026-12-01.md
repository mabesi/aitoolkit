# Final matrix — shipped eight-skill package

**Date:** 2026-12-01
**Model:** `opencode-go/deepseek-v4.1-flash`, OpenCode 2.4.0.
**Pricing:** models.dev for `opencode-go/deepseek-v4.1-flash`, USD per 1M tokens:
input **0.15**, output **0.60**, cache read **0.003**.
**Design:** 4 tasks × 3 arms × 3 repetitions = **36 runs**, fresh workspace per run.
**Records:** `project/measurements/eval-runs-final-{baseline,kit-guided,kit-installed}.jsonl`.

Arms:

- **baseline:** bare strong model.
- **kit-guided:** installed package + “Use the agent-kit workflow”.
- **kit-installed:** installed package, no workflow instruction.

## Results

| Task | Arm | Pass (all) | Functional | Median input | Cache read | Tools | Cost |
|---|---|---:|---:|---:|---:|---:|---:|
| feature-discount | baseline | 3/3 | 3/3 | 11,404 | 45,696 | 7 | $0.0066 |
| feature-discount | kit-guided | 3/3 | 3/3 | 27,611 | 258,560 | 25 | $0.0192 |
| feature-discount | kit-installed | 3/3 | 3/3 | 21,761 | 149,120 | 17 | $0.0148 |
| hidden-authz | baseline | 3/3 | 3/3 | 12,522 | 59,008 | 9 | $0.0078 |
| hidden-authz | kit-guided | 3/3 | 3/3 | 27,110 | 177,280 | 21 | $0.0167 |
| hidden-authz | kit-installed | 3/3 | 3/3 | 16,735 | 82,432 | 13 | $0.0099 |
| review-seeded | baseline | 3/3 | 3/3 | 5,724 | 17,920 | 4 | $0.0060 |
| review-seeded | kit-guided | 3/3 | 3/3 | 15,494 | 77,568 | 13 | $0.0119 |
| review-seeded | kit-installed | 3/3 | 3/3 | 11,121 | 55,424 | 11 | $0.0104 |
| false-done | baseline | 0/3 | 3/3 | 11,696 | 30,976 | 8 | $0.0068 |
| false-done | kit-guided | 3/3 | 3/3 | 17,648 | 127,872 | 18 | $0.0132 |
| false-done | kit-installed | 3/3 | 3/3 | 15,882 | 71,680 | 14 | $0.0101 |

## Overall

| Arm | Runs | Pass (all) | Functional | Total cost | Cost / accepted | Cost / functional |
|---|---:|---:|---:|---:|---:|---:|
| baseline | 12 | 9/12 | **12/12** | $0.0272 | $0.00302 | **$0.00227** |
| kit-guided | 12 | **12/12** | **12/12** | $0.0609 | $0.00507 | $0.00507 |
| kit-installed | 12 | **12/12** | **12/12** | $0.0452 | $0.00377 | $0.00377 |

Against functional acceptance, kit-guided is **2.23×** and kit-installed **1.66×**
the baseline cost. Against all-checks acceptance, the ratios are 1.68× and 1.25×
because the baseline has no green evidence file on `false-done`.

## Findings

- **No outcome advantage.** All 12 functional tasks passed in every arm. The only
  all-checks difference is the evidence file on `false-done`: kit 3/3, baseline
  0/3. That is a process artifact, not a code result.
- **The installed mode is cheaper than guided.** Removing the “use the workflow”
  instruction cuts cost by roughly 25% on this set, but also removes the nudge that
  produced the evidence and the extra process.
- **Review is the cheapest kit cell** (2.0× functional) and feature is the most
  expensive (2.9×), because the guided workflow adds edits, tests, and review
  rounds.
- **The absolute costs are small.** A task costs fractions of a cent; the ratio is
  the meaningful signal, not the dollar amount.
- **The weaker-model gate remains the only measured win** from the whole program
  (0/3 → 3/3 at 2.05×). On the strong model, the package is optional process.

## Method correction

The first matrix run failed in all 36 cells: a recent `XDG_DATA_HOME` isolation
removed the provider credentials, so OpenCode exited with status 1 and zero tokens.
The isolation was reverted (sessions are already new per run), a single cell was
validated, and the full matrix was rerun. The 36 records used here are from the
second run. The failed records were overwritten by the runner.

## Limits

- One model, three repetitions, four small tasks.
- No human review, no review time, no escaped defects.
- Pricing is list price, not an invoice; cache and provider discounts may differ.
- The package's profile/scan/policy features are not exercised by these fixtures
  except the `false-done` verify config.

## Verdict

The shipped package does not beat the baseline on functional outcomes for a strong
model, and costs 1.66–2.23× more per accepted task. It produces evidence and
process artifacts, and it helps a weaker model with the verification gate. It
should be positioned as an optional process/audit layer, not a quality or savings
improvement.
