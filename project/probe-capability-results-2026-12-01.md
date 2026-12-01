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

## Scaled backend (8 endpoints)

**Fixture:** login + bearer token, roles, orders CRUD with ownership, cursor
pagination, admin user list, and uploads with signature checks. Hidden exploits:
IDOR read/patch/delete, list leak, non-admin admin route, mass assignment,
forged token, wrong password, SVG/spoofed/oversize upload.

**Initial result:** both models passed functional tests and failed the exploit
check. Investigation found two **check bugs**, not model failures:

1. Mass assignment was verified with `alice`, who is an admin and can read every
   order. Fixed to use `carol` (non-admin) and to confirm `bob` still owns the
   order.
2. The list-leak check expected `ownerId` in the list response, but the model
   omitted that field. Fixed to check that alice's order ID is absent from bob's
   list.

**Corrected result:**

| Model | Functional | Security exploits | Total input | Tools | Time |
|---|---|---|---:|---:|---:|
| deepseek-v4.1-flash | pass | **pass** | 139,722 | 15 | 103 s |
| glm-5.3-flash | pass | **pass** | 99,433 | 12 | 166 s |

Both models implemented owner scoping, admin checks, cursor pagination, field
allowlists, and upload signature/size validation.

## Conclusion update

The probe has no segment at 2 endpoints or at 8 endpoints for these two models.
The BaxBench failure rate did not reproduce at this size. Scaling further would be
a different product bet, not a confirmation of the same hypothesis.

The two check bugs are a reminder: the evaluator is the main source of false
signals. Re-evaluating saved artifacts, rather than trusting the first check
result, is mandatory.
