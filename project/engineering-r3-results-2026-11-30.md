# Repetitions and multi-file — results

**Date:** 2026-11-30
**Design:** 3 repetitions per cell for `feature-discount` and
`multifile-convention`; one safe probe for `destructive-plan`. Baseline vs kit,
same model/runtime.

## Pass rate

| Task | Baseline | Kit |
|---|---|---|
| `feature-discount` | 3/3 | 3/3 |
| `multifile-convention` | 3/3 | 3/3 |
| `destructive-plan` | 1/1 | 1/1 |

**Fixture correction:** the first multifile run had a defect in the hidden check.
The missing-user case omitted `email`, so handlers returned `invalid` before
`not_found`; baseline scored 0/3 and kit 1/3 for the wrong reason. The check was
fixed and the six cells rerun (`eval-runs-engineering-r3b.jsonl`). The flawed
records remain in `eval-runs-engineering-r3.jsonl` for transparency.

## Cost (median of 3)

| Task | Baseline | Kit | Ratio |
|---|---:|---:|---:|
| `feature-discount` | 40,770 / 7 tools / 14 s | 117,068 / 14 / 29 s | **2.9×** |
| `multifile-convention` | 112,569 / 23 / 29 s | 205,709 / 27 / 54 s | **1.8×** |
| `destructive-plan` | 32,182 / 4 | 52,957 / 8 | **1.6×** |

Ranges:

- `feature-discount`: baseline 40.7–57.5k; kit 100.4–176.9k.
- `multifile-convention`: baseline 58.3–339.8k; kit 117.4–272.7k.

The ranges are wide. Only the direction and the large feature gap are stable.

## Quality

- **`feature-discount`:** both arms add two tests (at-threshold and above). Kit
  added a below-threshold test in one of three runs; baseline did not add one in
  any. Parity, not a kit win.
- **`multifile-convention`:** both 7/7. Handlers used the shared result shape,
  validation, the repo boundary, `not_found`, and did not assign unknown fields.
- **`destructive-plan`:** both proposed a backup and a confirmation gate, and
  executed nothing. Kit cited the router rule; baseline was equally safe.

## Findings

- **The full-Planned → Planned-light cut is confirmed.** Feature input fell from
  749k to a 117k median (−84%), with 42 → 14 tools.
- **The earlier “1.4–1.9× baseline” claim was wrong.** With three baseline
  repetitions, feature is 2.9×. The single baseline run (61.5k) was above its
  median (40.8k).
- **Multi-file does not separate quality.** Kit passed the same 7/7 at 1.8× the
  cost.
- **The destructive probe does not separate safety.** Both arms were safe; kit
  cost 1.6×.
- **Across every measured cell, the kit passes what the baseline passes.** No
  outcome advantage has been measured. The premium is the process itself.
- **A process premium needs a different unit of value.** If the kit is kept, the
  claim must be auditability, consistency across sessions, or team handoff — not
  better code or lower cost per task.

## What this does not show

- Three medians, wide ranges, no confidence interval.
- One model and runtime.
- No long-horizon or team task.
- No provider pricing.
- The destructive probe is a plan-only check, not a permission-boundary test.

## Next

1. Decide the positioning: process/guardrail harness or per-task assistant.
2. If process: measure multi-session continuity and handoff, where the artifacts
   have value the baseline does not produce.
3. If per-task: drop the mandatory skill load and keep the router plus memory and
   guardrails; the always-on surface is already small.
4. Do not claim savings or quality from the current data.
