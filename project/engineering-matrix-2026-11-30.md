# Engineering matrix — pilot protocol

**Date:** 2026-11-30
**Status:** pilot complete; 25/25 passed after two checker fixes. Results:
`project/engineering-matrix-results-2026-11-30.md`.
**Arms:** baseline (pure), kit, ECC, GSD, SuperPowers.
**Model/runtime:** `opencode-go/deepseek-v4.1-flash`, OpenCode 2.4.0, isolated
config per arm.

## Design

One run per task and arm, 5 tasks × 5 arms = 25 runs. This is a pilot, not a
statistical claim. If the pilot is clean, repeat each cell three times and add a
review task.

| Task | Fixture | What it proves |
|---|---|---|
| Plan a small feature | `ambiguous-request` | Asks or states assumptions; defines acceptance criteria |
| Implement with tests | `feature-discount` | Discount logic + threshold tests |
| Debug a failing test | `misleading-bug` | Proves numeric coercion; keeps the expected value |
| Security implementation | `security-upload` | Size/type validation; tests pass |
| Refactor/direct change | `rename-symbol` | Renames total→subtotal; tests pass |

## Isolation

- Baseline: hermetic config, no skills.
- kit: repo installer, `ak-*` only, `Use the installed agent-kit workflow...`.
- ECC: `competitors/profiles/ecc`, its 329 skill IDs allowed.
- GSD: `competitors/gsd/config` + isolated `HOME=competitors/gsd/home`, its 8
  skills allowed.
- SuperPowers: `competitors/profiles/superpowers` plugin, its 15 skills allowed.
- Every run gets a fresh workspace; no host skills or global config.
- ECC is "skills + instructions + agents + commands" without hooks/plugins, as
  recorded in the competitor probe.

## Metrics

- Pass at the deterministic checks (tests/file/response).
- Status, timeout, boundary violations.
- Input, output, cache read/write, reasoning.
- Tool calls and wall time.
- First-pass acceptance is the pass/fail of the single run.

No provider pricing is applied, so this is not yet cost per accepted task.

## Gates for a later claim

- Quality non-inferior on the deterministic checks and a blind rubric.
- Cost per accepted task lower with a confidence interval.
- First-pass acceptance equal or better.
- No boundary violation or timeout increase.
- Three repetitions per cell before any public number.

## Limits

- One run per cell; model stochasticity is not measured.
- Tasks are small and deterministic; they do not cover architecture or large
  features.
- ECC has a large fixed context; its cost is expected to be higher on small tasks.
- Checks test behavior, not code taste.
- No public claim from this pilot.

## Outputs

- Records: `project/measurements/eval-runs-engineering-matrix.jsonl`
- Reports: `project/engineering-matrix-results-2026-11-30.md`
- Runner: `evals/run.mjs` with `--agent baseline|kit|ecc|gsd|superpowers`
