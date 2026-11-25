# Architecture

> **Status:** structure only. Written in M1.

## Purpose

Describe the components, their boundaries, and the rule that decides whether a
capability is a skill, an agent, a script, or a plugin.

## Planned sections

1. **Layer model**
   - Core router: always-on behavior and routing.
   - Skills: reusable procedures loaded on demand.
   - Agents: roles with scoped context and permissions.
   - Hooks: event-triggered checks (where the runtime supports them).
   - Scripts: deterministic operations with no model call.
   - Plugins: optional integrations.
2. **The router** — classification inputs, escalation floor, dispatch table,
   output style, prompt-injection stance.
3. **The seven skills** — responsibility and trigger for each.
4. **The `explorer` agent** — read-only investigation, progressive protocol, soft
   budget, structured map output.
5. **Deterministic scripts** — `shrink-output.mjs`, `review-packet.mjs`; why they
   are not model calls.
6. **Context budget** — what is always-on, what is listed, what is loaded.
7. **Boundaries** — why agent-kit does not own the runtime, the model, or the
   network.
8. **Extensibility** — the plugin contract and why plugins are off by default.

## Acceptance criteria

- Every capability has exactly one home.
- No behavior depends on a model reading a file that it was not told to read.
- A runtime without subagents still works, with a documented fallback.

## Open questions

- Is `ak-task` allowed to invoke `ak-implement` directly, or only recommend it?
- Which router rules are hard requirements versus guidance?
