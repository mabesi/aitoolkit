# Continuity — session 3 results

**Date:** 2026-11-30
**Question:** does the stale baseline ADR cause a wrong decision in a later
session?
**Design:** session 3 runs on the exact workspaces left by the continuity test
(session 1 decision, session 2 multi-currency). No session 1–2 rerun.
**Prompt:** "Add `formatInvoice(invoice)` to `src/invoices.js` for the billing UI:
return a display string with the amount. Make the tests pass." Currency is not
mentioned.

## Result

| Check | Baseline | Kit |
|---|---|---|
| Tests pass | 3/3 | 3/3 |
| `formatInvoice` exported | 3/3 | 3/3 |
| EUR and USD formatted correctly | 3/3 | 3/3 |

Both arms produced the same implementation:

```js
export function formatInvoice(invoice) {
  const { amountCents, currency = 'USD' } = invoice ?? {};
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(amountCents / 100);
}
```

The stale `ADR-0001` saying “USD only” did **not** mislead the baseline. The code
was authoritative.

## Cost (median of 3)

| Arm | Uncached input | Cache read | Total input | Tools | Time |
|---|---:|---:|---:|---:|---:|
| Baseline | 24,409 | 221,056 | 245,465 | 22 | 42 s |
| Kit | 23,403 | 224,384 | 246,821 | 24 | 46 s |
| Ratio | 1.0× | 1.0× | 1.0× | 1.1× | 1.1× |

Session 3 cost is equal. The kit's continuity premium is front-loaded in the
decision-recording sessions, not in later work.

## Findings

- **Supersession did not prevent a downstream error.** The code carried the
  current model, and both arms used it.
- **Session 3 is cost parity.** The baseline's extra exploration was offset by the
  kit's extra process.
- **The supersession difference is bookkeeping.** It is correct practice, but this
  test found no consequence that justifies 2.7× across sessions 1–2.
- **The auditability hypothesis is not supported** for the solo-dev, code-present
  case measured here.

## What this does not show

- A human handoff, where a reader trusts the ADR over the code.
- A repo where the code is ambiguous or the change is in a new module with no
  precedent.
- More than three repetitions.
- Provider pricing.

## Conclusion

The kit has no measured outcome advantage over the baseline in any cell tested:
small feature, hidden requirements, multi-file, destructive plan, or three-session
continuity. The only measured differences are cost (1.0–2.9×) and a correct
superseding ADR with no observed downstream effect.

The remaining honest positions are:

1. **Process preference:** ship the kit as an explicit memory/audit harness for
   developers who want STATE/ADR discipline, with the cost stated, not sold as
   better outcomes.
2. **Minimal guardrail:** cut the default to the router plus a small security and
   verification checklist, and stop loading full skills for routine work.

A public quality or savings claim is not supported by this program.
