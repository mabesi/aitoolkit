# Architecture

agent-kit is a small set of instructions and deterministic scripts. It does not
own the model, the runtime, or the network.

## Components

| Component | Role | Loaded |
|---|---|---|
| Router | Triage, escalation floor, dispatch, guard, style | Always |
| `ak-task` | Requirements, acceptance criteria, risk, alternatives | On demand |
| `ak-implement` | Behavior-first tests, smallest correct diff | On demand |
| `ak-debug` | Reproduce, prove root cause, fix, regression test | On demand |
| `ak-verify` | Acceptance criteria to evidence | On demand |
| `ak-review` | Spec conformance plus quality over the full working tree | On demand |
| `ak-secure` | Surface-triggered security checklist | On demand |
| `ak-design` | Product understanding, direction, contract, validation | On demand |
| `ak-api` | API contract, errors, pagination, auth, versioning | On demand |
| `ak-docs` | README, guides, reference, ADR, runbook, changelog | On demand |
| `ak-data` | Data model, migration, backfill, index, backup | On demand |
| `ak-backend` | Service boundaries, auth, jobs, observability, runbook | On demand |
| `shrink-output.mjs` | Filters noisy tool output before it enters context | Script |
| `review-packet.mjs` | Bounded review packet with risk surfaces | Script |

The router's guardrails (auth, inputs, money, secrets, tests, evidence) apply
without loading a skill. A skill loads only when it changes the outcome.

## Layers

1. **Core router:** always-on behavior.
2. **Skills:** reusable procedures, loaded by metadata.
3. **Scripts:** deterministic operations, no model call.
4. **Plugins:** optional integrations, off by default (planned).

Agents and hooks are planned, not shipped.

## Router

The router first names the developer's goal(s): review, security, new design,
visual refresh, new project, new feature, or bug. A request can have more than
one, and the order matters. The intent selects the lead skill; the risk
classification then selects the ceremony.

The router classifies a request by impact, risk, uncertainty, and reversibility.
It collapses the score into three modes:

- **Direct:** local, reversible, no sensitive surface.
- **Planned:** bounded feature, several files, or a sensitive surface.
- **Structural:** new module, schema/auth change, systemic refactor.

The escalation floor promotes auth, secrets, persistence, public contracts,
migrations, payments, and agent configuration to at least Planned.

## Skill boundaries

- A capability is a skill when it is a reusable procedure.
- It is a script when it is deterministic and needs no model.
- It is an agent when it needs its own role and context (planned).
- It is a plugin when it depends on an external tool (planned).

## Deterministic scripts

- `shrink-output.mjs` keeps failures, stack traces, and summaries, and preserves
  the full log locally.
- `review-packet.mjs` collects status, diff from the merge base, staged, unstaged,
  and untracked files, flags sensitive surfaces, and redacts secret-like values.

## Memory

- `state/STATE.md` for the current task.
- `memory/PROJECT.md` for durable facts, in sections.
- `memory/decisions/ADR-*.md` for hard-to-reverse choices.

## What it is not

- An agent harness or scheduler.
- A code-graph engine.
- A deployment or publishing tool.
- A replacement for tests, review, or human judgment.
