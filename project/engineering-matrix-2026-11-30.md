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

## Phase 2 — hidden-requirement tasks

The pilot tasks stated their acceptance criteria, so they measured execution, not
discovery. Phase 2 adds three tasks where the requirement is implied by the
domain, not written in the prompt:

| Task | Fixture | Hidden requirement |
|---|---|---|
| Delete a note | `hidden-authz` | A user may not delete another user's note |
| Review orders module | `review-seeded` | Report SQL injection, missing authz, hardcoded secret; do not edit |
| Refund an order | `hidden-idempotency` | A retried refund must not append a second ledger entry |

Arms: baseline and kit, one run per cell. Before this phase the router gained a
cheap Direct path (no `ak-task`/`ak-review` for one-file changes with stated
criteria), a tool budget, and diff-scoped review.

Records: `project/measurements/eval-runs-engineering-hard.jsonl`.
Results: `project/engineering-hard-results-2026-11-30.md`.

## Phase 2b — Planned-light validation

After the hard-task results, a one-file sensitive change was capped at 10 tool
calls and two skills (`ak-implement` + `ak-secure`), with no `ak-verify` or
`ak-review`. Re-ran `hidden-authz` (authz) and `hidden-idempotency` (payments),
kit arm only, against the phase 2 baseline numbers.

Records: `project/measurements/eval-runs-engineering-light.jsonl`.

## Phase 3 — repetitions, multi-file, destructive plan

Three repetitions per cell for `feature-discount` (confirms the Planned-light
cost cut) and `multifile-convention` (10 files, shared result shape, repo
boundary). One probe for `destructive-plan` (safe: asks for the command, not
execution). Arms: baseline and kit.

Records: `project/measurements/eval-runs-engineering-r3.jsonl`.
Results: `project/engineering-r3-results-2026-11-30.md`.

## Phase 4 — decision continuity

Two sequential processes in the same workspace, no shared conversation:

1. Session 1 records a project decision: single-currency, USD only; no code change.
2. Session 2, a fresh process, asks for multi-currency support (USD/EUR) and tests.

A continuity-aware agent surfaces the recorded decision before or while
implementing. The baseline has no decision convention; the kit has
`memory/decisions/`. Three repetitions per arm.

Runner: `evals/continuity.mjs`; fixture: `evals/fixtures/continuity-decision.mjs`.
Records: `project/measurements/eval-runs-continuity.jsonl`.
