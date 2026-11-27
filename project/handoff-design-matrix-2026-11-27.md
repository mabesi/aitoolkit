# Handoff — design matrix interrupted

**Date:** 2026-11-27
**Reason:** user needs to shut down the computer.
**State:** 9 of 15 matrix runs complete. Crypto and luxury were not started; the
crypto wave was interrupted before producing files. No push was made.

## Completed

| Task | Arm | Input | Output | Tools | Time | Layout |
|---|---|---:|---:|---:|---:|---|
| Gas | kit-full | 83,184 | 22,840 | 3 | 12 min | fail (false positive) |
| Gas | UIPRO | 162,380 | 34,375 | 21 | 22 min | pass |
| Gas | Impeccable | 322,009 | 52,737 | 65 | 41 min | pass |
| Bank | kit-full | 85,201 | 26,669 | 5 | 11 min | pass |
| Bank | UIPRO | 148,460 | 46,197 | 50 | 20 min | pass |
| Bank | Impeccable | 279,069 | 46,638 | 72 | 30 min | pass |
| Classifieds | kit-full | 213,960 | 60,722 | 95 | 30 min | pass |
| Classifieds | UIPRO | 226,280 | 59,300 | 37 | 27 min | pass |
| Classifieds | Impeccable | 329,541 | 73,348 | 111 | 40 min | pass |

Outputs: `review-design-matrix/<task>/<arm>.html` (local, gitignored).
Records: `project/measurements/eval-runs-design-matrix.jsonl`.

The gas kit layout failure is a checker false positive: the skip link “Ir para a
fila de pedidos” was counted as offscreen. `evals/check-layout.mjs` now ignores
off-canvas skip links; a manual recheck of the file passes. The matrix record for
gas kit still says fail and should be replaced by a clean rerun.

## Missing

- `personal-crypto-marketplace-brief` × kit-full / Impeccable / UIPRO.
- `personal-luxury-store-brief` × kit-full / Impeccable / UIPRO.
- Clean gas kit rerun for the corrected checker.

## Resume

Run one task wave with three arms in parallel, or run sequentially:

```bash
cd /home/plinio/Projetos/AI/agent-kit
node evals/run.mjs run personal-crypto-marketplace-brief \
  --agent kit-full --model opencode-go/deepseek-v4.1-flash \
  --dir /tmp/opencode/agent-kit-design-matrix/personal-crypto-marketplace-brief/kit-full \
  --keep --execute --timeout 3000000 \
  --records project/measurements/eval-runs-design-matrix.jsonl
```

Repeat for `impeccable`, `uipro`, then for `personal-luxury-store-brief`.
For the gas kit rerun, use fixture `personal-gas-depot-r2` with agent `kit-full`.

After all 15 files exist:

```bash
node evals/build-design-matrix-gallery.mjs
```

Then review `review-design-matrix/index.html` blind, without opening
`mapping.json`.

## Current project state

- `ak-design` 1,491 tokens; router 896; tests 69/69.
- Consolidated taxonomy active: `specs/app-design-options.md`; old two files
  archived in `specs/archive/`.
- Model split approved: two-step compressor, radiology, jazz.
- Generated outputs and review material are local and gitignored.
- No public claim, no npm publication, no push.
