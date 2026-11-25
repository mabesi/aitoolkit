# Plugins

> **Status:** structure only. Written in M3. No plugin is enabled by default.

## Purpose

Let capability grow without growing the always-on core.

## Planned sections

1. **Plugin contract** — identifier, version, supported runtimes, external
   dependencies, required tools, permissions, skills/hooks provided, install and
   removal procedure, fallback when unavailable.
2. **`graph-client`** — Graphify or another index as an auxiliary map; content-hash
   freshness; fallback to `grep` and direct reads; never a source of truth.
3. **`browser-qa`** — headless functional checks and screenshots for rendered
   validation.
4. **`deep-sec`** — SAST and dependency scanning; what it does and does not
   replace.
5. **Installation and removal** — `agent-kit plugin add|remove`; no automatic
   download or execution without consent.
6. **Failure behavior** — a missing plugin degrades to the core flow and states
   the loss explicitly.

## Acceptance criteria

- Core install works with every plugin absent.
- A plugin cannot silently expand permissions.
- Removing a plugin leaves no orphaned trigger in the router.

## Open questions

- Whether plugins ship inside the npm package or are fetched on demand.
- How to verify a third-party plugin without executing it.
