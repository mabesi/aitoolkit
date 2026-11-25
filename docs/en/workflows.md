# Workflows

> **Status:** structure only. Written in M2.

## Purpose

Define the three execution modes and the gates that apply to each, so ceremony
matches risk instead of file count.

## Planned sections

1. **Risk dimensions** — impact, risk, uncertainty, reversibility. File count is a
   hint, never the trigger.
2. **Modes**
   - Direct: local, reversible, no sensitive surface.
   - Planned: bounded feature or any sensitive surface.
   - Structural: new module, schema/auth change, systemic refactor.
3. **Escalation floor** — auth, authorization, secrets, persistence, public
   contracts, migrations, payments, agent configuration.
4. **Dynamic escalation** — how the agent stops and reclassifies.
5. **Acceptance criteria** — what a good mini-spec contains and what it omits.
6. **Verification** — criterion → evidence → PASS / FAIL / UNVERIFIED.
7. **Review** — spec-conformance pass, quality pass, full working-tree packet,
   severity and reproducible evidence.
8. **Debugging** — reproduce, hypothesize, investigate, prove root cause, fix,
   add regression test, verify.
9. **Alternatives** — when the agent must present a better path, and when it must
   stay quiet.
10. **Pre-mortem** — the short "how does this fail in three months?" check for
    high-risk changes.

## Acceptance criteria

- A one-file auth change is Planned, not Direct.
- A ten-file mechanical rename can still be Direct.
- Every mode has a falsifiable exit condition.

## Open questions

- Should the mini-spec live in chat, `STATE.md`, or a task file?
- How many alternatives is too many? Proposed cap: two.
