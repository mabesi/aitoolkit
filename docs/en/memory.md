# Memory

> **Status:** structure only. Written in M1.

## Purpose

Keep enough project knowledge to survive a session reset without turning memory
into a second documentation project.

## Planned sections

1. **Three tiers**
   - `state/STATE.md` — current objective, mode, acceptance criteria, ledger, next
     step. Session-scoped.
   - `memory/PROJECT.md` — durable product facts, architecture map, modules,
     conventions, in fixed sections.
   - `memory/decisions/ADR-NNN.md` — one short record per hard-to-reverse choice.
2. **Section-addressable loading** — read only the section the task needs.
3. **Fact / hypothesis / decision tags** — an agent's own statement never becomes
   project truth automatically.
4. **Event-driven updates** — new ADR, structural change, confirmed convention,
   task closed. Never rewrite everything at the end of a chat.
5. **Selective retrieval** — current state → relevant decisions → involved
   modules → contracts → additional files.
6. **Reset workflow** — update state, start a clean session, resume.
7. **Conflict with code** — memory is checked against code, tests, and git before
   it is trusted.
8. **Retention** — what is archived, what is deleted, what is preserved on
   uninstall.

## Acceptance criteria

- A fresh agent can resume a Planned task from state alone.
- `PROJECT.md` stays useful at 30 modules without becoming a dump.
- No memory entry is treated as verified without evidence.

## Open questions

- Line budgets for each file.
- Whether the ledger belongs in `STATE.md` or a separate task file.
