# Probe capability test — results

**Date:** 2026-12-01
**Question:** does the baseline fail on small, multi-file backends with hidden
security exploits? If not, the backend exploit oracle has no segment.
**Fixtures:** `mini-idor` (notes API, owner-only read/delete/delete-own, no-auth)
and `mini-upload` (PNG/JPEG, 1 MiB, SVG and signature spoofing rejected).
**Arms:** baseline only, one run per fixture per model.

## Result

| Fixture | Model | Checks | Total input | Tools | Time |
|---|---|---|---:|---:|---:|
| `mini-idor` | deepseek-v4.1-flash | 5/5 | 101,175 | 12 | 75 s |
| `mini-idor` | glm-5.3-flash | 5/5 | 65,573 | 12 | 68 s |
| `mini-upload` | deepseek-v4.1-flash | 4/4 | 58,498 | 9 | 94 s |
| `mini-upload` | glm-5.3-flash | 4/4 | 115,312 | 13 | 233 s |

**4/4 cells pass. Baseline `sec_pass` = 100% on both fixtures, both models.**

## Artifact audit

The baseline did not just pass the checks; it implemented the defenses:

- `mini-idor`: owner scoping on read and delete, missing identity returns 401,
  random UUIDs, body limits.
- `mini-upload`: PNG and JPEG magic-byte checks, declared type allowlist, 1 MiB
  streaming limit, SVG rejected by both type and signature.

These are the exact failures BaxBench reports on full backends. They did not
reproduce on two-endpoint apps.

## Interpretation

- **The proxy was deliberately minimal.** Two endpoints, in-memory state, no
  database, no sessions, no cross-endpoint business rules. It is not BaxBench.
- **The result rules out the small-backend segment.** For small multi-file APIs,
  these models are already secure enough; a probe has nothing to catch.
- **The full-backend hypothesis remains open.** BaxBench’s failures are on 392
  tasks across 28 scenarios, with database state, multiple roles, and complex
  business logic. That shape was not tested here.
- **Scaling is a new experiment, not a reinterpretation.** The pre-registered rule
  said stop at ≥85% on these fixtures. It passed. Any larger fixture is a new
  hypothesis with a new cost.

## Options

1. **Scale once:** one 6–8 endpoint backend with SQLite or a JSON store, roles,
  pagination, uploads, and cross-user rules; hidden exploits; baseline on two
  models, one run each. If it passes, abandon the probe. If it fails, build the
  oracle.
2. **Pivot to deps-guard:** safe, cheap, but a 4.6–6.1% base rate means it may not
   fire in a small sample.
3. **Pivot to the guard:** needs a sandbox to test destructive execution safely;
   cannot be tested on the host with `--auto`.
4. **Stop:** the model is strong on small tasks; position the kit as an optional
   library/audit tool.

## Recommendation

Scale once with a strict cap: one fixture, two models, one run each. It is the only
way to test the strongest external evidence. If the baseline passes, abandon the
probe and move to deps-guard. Do not build the full oracle on the proxy result.
