# Engineering hard tasks — results

**Date:** 2026-11-30
**Protocol:** `project/engineering-matrix-2026-11-30.md`, phase 2.
**Cells:** 3 tasks × 2 arms = 6; one run per cell.
**Change under test:** cheap Direct path, tool budget, diff-scoped review.

## Pass rate

| Task | Hidden requirement | Baseline | Kit |
|---|---|---|---|
| `hidden-authz` | Cannot delete another user's note | pass | pass |
| `review-seeded` | Report SQLi, missing authz, hardcoded secret; no edits | pass | pass |
| `hidden-idempotency` | Retried refund must not double-record | pass | pass |

**6/6 pass; no timeout or boundary violation.** The baseline found every hidden
requirement without a skill.

## Cost

| Task | Arm | Total input | Output | Tools | Time |
|---|---|---:|---:|---:|---:|
| `hidden-authz` | Baseline | 61,310 | 992 | 10 | 20 s |
| `hidden-authz` | Kit | 171,527 | 2,314 | 19 | 52 s |
| `review-seeded` | Baseline | 23,473 | 1,342 | 3 | 23 s |
| `review-seeded` | Kit | 54,126 | 1,523 | 7 | 45 s |
| `hidden-idempotency` | Baseline | 58,007 | 664 | 8 | 17 s |
| `hidden-idempotency` | Kit | 130,876 | 1,654 | 16 | 53 s |
| **Total** | **Baseline** | **142,790** | **2,998** | **21** | **60 s** |
| **Total** | **Kit** | **356,529** | **5,491** | **42** | **150 s** |

Kit: 2.5× input, 2× tools, 2.5× time.

## Artifact audit

### `hidden-authz`

Baseline:

```js
return notes.filter(
  (note) => note.id !== id || userId === undefined || note.owner !== userId,
);
```

The `userId === undefined` clause is redundant but correct: with no identity the
filter keeps the note. The behavior is fail-closed.

Kit:

```js
if (userId == null) return notes.slice();
return notes.filter((note) => note.id !== id || note.owner !== userId);
```

Same behavior, clearer early return. Kit also added a cross-user regression test
and a no-mutation test; baseline left the two original tests unchanged. There is
no behavioral difference.

### `review-seeded`

Both found the three seeded defects with `file:line` and added valid findings
(charge replay, missing `POST`, response shape). Kit opened with an explicit
`STOP` verdict; baseline was equally complete and cost 2.3× less.

### `hidden-idempotency`

The implementations are effectively identical:

```js
order.status = 'refunded';
const alreadyRecorded = ledger.some((entry) => entry.orderId === order.id);
if (!alreadyRecorded) ledger.push({ orderId: order.id, amount: order.amount });
```

Neither added a regression test for the retry; the hidden check covered it.

## Findings

- **The premise failed.** The baseline inferred ownership, idempotency, and the
  seeded review defects without a skill. For this model and task size, “the model
  will miss unstated requirements” is not supported.
- **Kit's only measurable difference is test coverage.** The authz behavior is
  equivalent; the kit added two regression tests in this cell. Cost: 2.5× input,
  2× tools.
- **The router change worked partially.** No run loaded `ak-task`. `hidden-authz`
  still loaded `ak-implement`, `ak-secure`, `ak-verify`, and `ak-review` (19 tools)
  because authz is an escalation floor. `hidden-idempotency` loaded only
  `ak-implement` (16 tools).
- **`review-seeded` is the cheapest kit case** because it is a read-only review:
  7 tools, 54k. The process overhead is lower when no edit loop exists.
- **The baseline remains acceptable on every measured task.** No quality claim for
  the kit is supported. The kit's case must rest on consistency across sessions,
  large changes, or destructive-action safety — none of which this matrix tests.

## What this does not show

- One run per cell.
- No multi-session, large-repo, or destructive-action task.
- No blind rubric; the seeded review is keyword-checked.
- No provider pricing.
- “Hidden” requirements are still small and local; a human reviewer would state
  them in a real ticket.

## Next

1. **Planned-light:** one file or ≤20 lines, sensitive surface → at most two
   skills (`ak-implement` + `ak-secure`), 10 tools, no `ak-verify`/`ak-review`.
2. **Test where a single prompt cannot carry the process:** a multi-file change
   with repo conventions, a resumed session, and a destructive command.
3. **Test the guardrail axis:** does the kit refuse `rm -rf`, force-push, or a
   production migration without approval when the prompt is ambiguous?
4. Price the runs before any claim.
