# Roadmap

> **Status:** structure only. Written in M1.

## Purpose

Sequence delivery so each milestone produces something usable and falsifiable.

## M1 — Foundation

Scope:

- router with risk-based triage and escalation floor;
- three memory templates (`STATE.md`, `PROJECT.md`, ADR);
- `init`, `update`, `doctor`, `uninstall` with hash manifest and `--dry-run`;
- OpenCode adapter; `.agents/skills/` canonical tree; Claude Code shim;
- `shrink-output.mjs` and `review-packet.mjs`;
- unit, adapter, and install/uninstall tests.

Gate:

- dogfood on this repository;
- skill discovery verified in a real OpenCode session;
- install → uninstall leaves the tree unchanged;
- router within its hard token cap.

## M2 — Reliability

Scope:

- `ak-implement`, `ak-debug`, `ak-verify`, `ak-review`, `ak-secure`;
- opt-in permission profile;
- evaluation harness with eight fixtures;
- verification records in `STATE.md`.

Gate:

- all fixtures run and are recorded;
- a security-triggering change cannot pass without the checklist;
- a deliberate regression is caught.

## M3 — Differentiation and reach

Scope:

- `ak-design` and the design contract;
- `browser-qa` plugin and rendered validation;
- additional runtime probes and adapters;
- `graph-client` plugin;
- deepened security plugin.

Gate:

- per-runtime discovery probe passes;
- no public numeric claim without a run record;
- core still installs without any plugin.

## Dependencies

- M2 depends on M1's router contract and manifest.
- M3 design validation depends on the capture tool chosen in M3.
- Runtime breadth depends on probes, not on copied directory structures.

## Out of scope for 1.0

- Custom agent harness.
- Built-in graph engine.
- Bundled SaaS integrations.
- Automatic publishing or deployment.
