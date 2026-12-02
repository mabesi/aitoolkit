# Memory

Memory exists so a long project survives a session reset without becoming a second
documentation project.

## Three files

| File | Scope | Content |
|---|---|---|
| `.aitoolkit/state/STATE.md` | Session | Objective, mode, acceptance criteria, ledger, next step |
| `.aitoolkit/memory/PROJECT.md` | Durable | Product, architecture map, modules, conventions, commands, constraints |
| `.aitoolkit/memory/decisions/ADR-NNN.md` | Durable | One record per hard-to-reverse decision |

`PROJECT.md` uses fixed sections so the agent can load only the relevant one.
The ADR template lives at `.aitoolkit/memory/decisions/ADR.template.md`.

## Tags

Every entry is tagged:

- `FACT`: verified against code, tests, or git.
- `HYPOTHESIS`: plausible, not confirmed.
- `DECISION`: chosen, with rationale.

An agent's own statement never becomes project truth automatically.

## Updates

Updates are event-driven:

| Event | Update |
|---|---|
| New hard-to-reverse decision | ADR |
| Structural change | `PROJECT.md` architecture or modules |
| New confirmed convention | `PROJECT.md` conventions |
| Step completed | `STATE.md` ledger |
| Task closed | Consolidate, archive if useful |

Do not rewrite everything at the end of a chat.

## Reset workflow

1. Update `STATE.md` with objective, decisions, files, and next step.
2. Start a clean session.
3. Ask the agent to continue from `STATE.md`.

The new session reads a small state file instead of resending the whole history.

## Trust

Memory never overrides code, tests, or git. If the memory says one thing and the
code says another, the code wins until the discrepancy is explained.

## Uninstall

`aitoolkit uninstall` preserves `state/` and `memory/` by default. Use
`--purge-state` to remove them.
