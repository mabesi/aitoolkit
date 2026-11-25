# Token economics

> **Status:** structure only. Written in M2. See [Evaluation](./evaluation.md)
> for the measurement protocol and claims policy.

## Purpose

Explain where token cost actually comes from, what agent-kit changes, what it
costs, and how the effect is measured.

## Planned sections

1. **Cost hierarchy** — history resend, tool output, always-on prefix, retries,
   skill metadata.
2. **What agent-kit reduces**
   - always-on prefix: router instead of inlined skill bodies;
   - tool output: deterministic log filtering;
   - review payload: bounded review packet;
   - iteration cost: focused tests first;
   - long sessions: state checkpoint and clean resume;
   - rework: verification and root-cause debugging.
3. **What agent-kit costs** — skill descriptions, verification steps, memory
   writes, subagent calls.
4. **Where it may not help** — trivial tasks, tasks without verbose output, very
   short sessions.
5. **Prompt caching** — changes price per token, not context pressure or attention
   dilution.
6. **The metric** — accepted verified deliveries per unit of total cost.
7. **Measurement protocol** — fixtures, repetitions, recorded metadata,
   distributions.
8. **Claims policy** — no percentage without a recorded run.

## Acceptance criteria

- The README never contains an unmeasured numeric saving.
- Every published number links to a run record with environment metadata.

## Open questions

- Which runtime usage fields are reliable enough to automate collection?
- Minimum repetitions for a publishable number.
