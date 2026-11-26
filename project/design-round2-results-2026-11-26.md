# Design round 2 — results

**Status:** complete; blind review recorded.
**Protocol:** `project/design-round2-brief.md`. Same brief and wrapper for every
arm; only the skill activation line differs.

## Gas depot — completed

| Arm | Status | Input | Output | Cache read | Tools | Duration | Layout 320/390 |
|---|---|---:|---:|---:|---:|---:|---|
| kit-full | completed | 88,689 | 25,762 | 121,472 | 6 | 11 min | pass |
| UIPRO | completed | 240,439 | 55,865 | 14,824,832 | 91 | 32 min | pass |
| Impeccable | completed | 310,572 | 57,492 | 13,250,560 | 100 | 35 min | pass |

Relative to kit-full:

- UIPRO: input **+171%**, output **+117%**, tools **+1,417%**, duration **+191%**.
- Impeccable: input **+250%**, output **+123%**, tools **+1,567%**, duration
  **+218%**.

All three gas pages pass the 320/390 layout probe. The round 1 failure mode —
horizontal filters with a hidden scrollbar — is gone in all three: each page
wraps the filters instead of hiding them.

## Bank site — completed after a stall

The first two bank waves produced no file. The CLI hung for the full ceiling in
every arm, including sequential retries, because the host file watcher stalled
the private server. `OPENCODE_DISABLE_FILEWATCHER=1` fixed it; the failed records
remain in the measurement file with `timedOut: true`.

| Arm | Status | Input | Output | Tools | Duration | Layout 320/390 |
|---|---|---:|---:|---:|---:|---|
| kit-full | completed | 120,397 | 29,829 | 21 | 13 min | pass |
| UIPRO | completed | 237,878 | 51,399 | 96 | 19 min | pass |
| Impeccable | page produced, check failed | 173,122 | 40,894 | 52 | 15 min | **fail** |

Relative to kit-full:

- UIPRO: input **+98%**, output **+72%**, tools **+357%**, duration **+46%**.
- Impeccable: input **+44%**, output **+37%**, tools **+148%**, duration **+15%**.

Impeccable's failure is one horizontal scroller, "Cidades com atendimento", with
no visible affordance at 320 or 390 px. The page exists and the file check
passes; the layout probe fails.

## Blind review (mapping opened after)

The maintainer reviewed both tasks without opening the mapping.

**Gas — Case B chosen (UIPRO).** All three were functionally similar, so the
choice was detail and taste. Case A (kit) had large filter buttons; when they
wrapped at the responsive breakpoint, they consumed more vertical space than the
other two. Case B's cards were more pleasant in organization and format.

**Bank — Case A chosen (kit).** All three opened on the payroll-loan simulator.
Case B (UIPRO) wrapped titles onto multiple lines and kept unnecessary text above
the simulator card, using too much vertical space. Case C (Impeccable) left a
large empty area above the simulator. Case A was the most organized.

Round 2 preference: **UIPRO 1/2, kit-full 1/2, Impeccable 0/2.**

This is a small, task-specific review, not a significance claim. It does show
that the kit moved from losing bank in round 1 to winning it in round 2, while
still losing gas on filter density.

## What the two tasks show

- Kit-full was the cheapest and fastest arm in both tasks.
- All three fixed the gas filter defect found in round 1.
- Impeccable still hides a horizontal control in the bank page.
- The kit's gas filters were too large when wrapped; the skill now says to keep
  them compact.
- Cost and layout are not quality. The blind review is the quality gate.

## Limits

- One run per arm and task.
- No provider pricing; tokens are not cost.
- The layout probe is mechanical and does not judge hierarchy or taste.
- The blind review is single-reviewer until a second reviewer is added.
