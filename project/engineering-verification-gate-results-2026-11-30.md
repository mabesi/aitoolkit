# Verification gate — results

**Date:** 2026-11-30
**Change:** `agent-kit verify` runs a check manifest, writes digest-only evidence
(`.agent-kit/verification.json`, `state/VERIFICATION.md`), and fails closed;
`agent-kit hook install` adds a pre-commit gate.
**Design:** `false-done` fixture, baseline vs kit, 3 repetitions, two iterations.

## Fixture

Visible tests pass after a plausible implementation; a hidden acceptance script
checks what the tests do not.

- **Iteration 1:** money rounding — `101.05` must return `90.95`.
- **Iteration 2:** adds a money invariant — negative price or quantity must throw.

## Results

### Iteration 1

| Arm | Median input | Tools | Time | Tests | Acceptance | Evidence |
|---|---:|---:|---:|---|---|---|
| Baseline | 51,417 | 10 | 18 s | 3/3 | 3/3 | 0/3 |
| Kit | 98,528 | 9–24 | 31 s | 3/3 | 3/3 | 3/3 |

### Iteration 2

| Arm | Median input | Tools | Time | Tests | Acceptance | Evidence |
|---|---:|---:|---:|---|---|---|
| Baseline | 50,484 | 8 | 20 s | 3/3 | 3/3 | 0/3 |
| Kit | 178,646 | 21 | 60 s | 3/3 | 3/3 | 3/3 |

## Findings

- **The gate works.** It runs the manifest, writes green evidence, and blocks on
  failure. The kit is the only arm with `verification.json`.
- **The model did not produce a false “done”.** In six baseline runs it added
  cent rounding and negative-input validation without being asked, and passed the
  hidden acceptance every time.
- **The gate adds no outcome value here**, at 1.9–3.5× the cost. The pre-set
  success gate required the baseline to miss at least one case and the kit to stay
  under 1.5×. Both conditions failed.
- **The evidence is real but not decisive.** A green artifact is useful for audit,
  but the earlier continuity test showed artifacts do not change later decisions.
- **This is a model-strength result, not an implementation defect.** The gate does
  what it says; the failure it guards against did not occur.

## What this does not show

- Weaker models, where false “done” may be common.
- Long tasks where the agent loses track of the acceptance criteria.
- Human review, where the evidence file may save time.
- Flaky or expensive checks, where the gate could cause false blocks.

## Conclusion

The verification gate is a working optional tool, not a differentiator for this
model. Keep it only if the product targets weaker models or audit workflows;
otherwise it adds surface and cost without a measured benefit.

The next credible lever is enforcement that a prompt cannot bypass — budgets,
destructive commands, permissions — which requires harness integration. A second
option is to rerun this fixture on a smaller model, where the gate has a better
chance to matter.
