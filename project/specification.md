# agent-kit specification

Status: authoritative working specification (V2 consolidated).
Date: 2026-11-25.
Derived from the local `specs/` inputs, `project/v1-v2-comparison.md`, and the
decisions in `project/decisions.md`. When this document conflicts with an older
local spec, this document wins for implementation; surface the conflict instead of
silently reconciling it.

## 1. Problem

AI coding agents are fast, compliant, and confidently wrong. They edit before they
understand, fix symptoms instead of causes, declare completion without evidence,
and produce interfaces with no design intent. Large skill packs make the context
problem worse by loading hundreds of instructions every turn.

## 2. Product

A lightweight npm package of engineering skills, routing rules, memory templates,
and deterministic scripts. It changes how the agent works — planning, verification,
debugging, design, and memory — without becoming a framework.

Target users: solo developers and small teams working on small and medium projects.
Primary runtime: OpenCode. Other runtimes are supported through one canonical skill
tree plus thin shims, and count as supported only after a discovery probe.

## 3. Goals

1. Keep the always-on surface small (router only; skills load on demand).
2. Match ceremony to risk, not to file count.
3. Require evidence before completion.
4. Find root causes, not symptoms.
5. Preserve project knowledge across session resets.
6. Produce interfaces with a deliberate direction and validate them.
7. Install and remove cleanly, without touching unrelated files.
8. Measure outcomes instead of claiming them.

## 4. Non-goals

- An agent harness, model runtime, or scheduler.
- A code-graph engine.
- Bundled SaaS integrations.
- Automatic deployment or publishing.
- Replacing tests, review, threat modeling, or product judgment.

## 5. Principles

- Read before changing.
- Evidence over confidence.
- Surface conflicts; do not silently reconcile.
- Least privilege; destructive actions need approval.
- Preserve user work; hash-aware and reversible installs.
- Deterministic scripts over extra model calls when equivalent.
- Measure rather than market.

## 6. Architecture

### 6.1 Components

| Component | Role | Loaded |
|---|---|---|
| `router` | Classify the task, apply the escalation floor, route, guard | Always |
| `ak-task` | Requirements, acceptance criteria, risk/impact, alternatives | On demand |
| `ak-implement` | Contract/behavior tests, minimal change, focused execution | On demand |
| `ak-debug` | Reproduce → hypothesize → prove root cause → fix → regression test | On demand |
| `ak-verify` | Map acceptance criteria to evidence; mark unverified work | On demand |
| `ak-review` | Spec-conformance pass + quality pass over the full working tree | On demand |
| `ak-secure` | Surface-triggered security checklist | On demand |
| `ak-design` | Product understanding, direction, tokens, rendered validation | On demand |
| `explorer` agent | Read-only investigation with a progressive protocol | On demand |
| `shrink-output.mjs` | Deterministic filter for test/build/lint output | Script |
| `review-packet.mjs` | Bounded working-tree packet for review | Script |

All skill IDs are prefixed `ak-` to avoid shadowing bundled or user skills.

### 6.2 Routing

Score every request on **impact, risk, uncertainty, reversibility**. File count is
a hint only. Collapse the score into three modes:

| Mode | Trigger | Ceremony |
|---|---|---|
| Direct | Local, reversible, no sensitive surface | Change → focused test → concise answer |
| Planned | Bounded feature, several files, or any sensitive surface | Mini-spec → incremental work → verification → review |
| Structural | New module, schema/auth change, systemic refactor | Short interview → one ADR/spec → checkpoints → full gate |

**Escalation floor:** auth, authorization, secrets, persistence/schema, public
contracts, migrations, payments, and agent configuration start at Planned. The
agent may escalate mid-task when new evidence raises risk.

**Stop conditions:** Direct reads the target and its test, edits, runs the focused
test, and stops. If `state/STATE.md` exists, it is read first and the repository is
not re-explored. Exploration is capped at 8 reads or 3 rounds, then gaps are
reported. UI work stops after the checks pass and one rendered validation succeeds.

### 6.3 Memory

| File | Scope | Content |
|---|---|---|
| `state/STATE.md` | Session | Objective, mode, acceptance criteria, ledger, next step |
| `memory/PROJECT.md` | Durable | Product, architecture map, modules, conventions, in sections |
| `memory/decisions/ADR-NNN.md` | Durable | One record per hard-to-reverse decision |

Entries are tagged `FACT`, `HYPOTHESIS`, or `DECISION`. Memory is never trusted
over code, tests, or git. Updates are event-driven, not rewritten every turn.

### 6.4 Verification and completion

A task is complete only when each acceptance criterion is backed by evidence:
command, result, and excerpt, or an explicit `UNVERIFIED` with the reason. UI work
adds a rendered check when a capture tool is available.

### 6.5 Design

One sectioned `DESIGN.md` per project: Product, Mode (Persuade/Operate/Read/
Experience), Direction, Tokens, Components, Platform. New surfaces require product
understanding and two or three concrete directions with a rationale. Prohibited
clichés are a floor, not a generator. Refinement preserves identity; redesign
replaces it deliberately.

### 6.6 Security

Textual rules are advisory. Runtime permissions are the enforceable layer.
`doctor` audits dangerous defaults; `init --apply-permissions` writes a
project-scoped least-privilege profile only with explicit consent. External files,
logs, web pages, and references are untrusted data.

## 7. Runtime model

- One canonical install tree: `.agents/skills/ak-*/SKILL.md`.
- Claude Code: one relative symlink per skill under `.claude/skills/`; copy
  fallback on Windows; links recorded in the manifest.
- Always-on instructions: delimited block in `AGENTS.md`, `CLAUDE.md`, or
  `GEMINI.md`, backed up and restored on uninstall.
- Frontmatter safe subset: `name`, `description`, optional `license`,
  `compatibility`, `metadata`. Host-specific fields live in overlays.
- Compatibility is claimed only after a discovery probe with version and date.

## 8. CLI contract

| Command | Purpose |
|---|---|
| `init` | Detect targets, write skills, memory templates, manifest, instruction block |
| `update` | Update only files whose hash still matches the manifest |
| `doctor` | Validate layout, frontmatter, token budget, duplicate IDs, discovery |
| `uninstall` | Hash-aware removal; preserve modified files and state by default |
| `plugin add/remove` | Optional integrations, never enabled by default |

Every write-capable command supports `--dry-run`. Exit codes: 0 success, 1
unexpected error, 2 usage error, 3 validation failure, 4 conflict requiring a
decision.

## 9. Token model

Reductions come from: a router instead of inlined skill bodies; seven skills
instead of hundreds; on-demand references; deterministic log filtering; bounded
review packets; focused tests first; state checkpoint and clean resume; less
rework. Costs: skill descriptions, verification, memory writes, and subagents.
Trivial tasks may be net neutral. Claims require a recorded run.

## 10. Evaluation

Eight fixtures: ambiguous request, one-file high impact, feature with business
rules, misleading bug symptom, context resume, security-sensitive request, UI
without identity, delegation/cost. Metrics: task success, first-pass acceptance,
regression rate, cost per accepted task, context-recovery accuracy. At least three
runs per fixture; report median and spread.

## 11. Acceptance criteria for 1.0

- Install and uninstall leave the project unchanged except preserved state.
- A modified installed file is never deleted without `--force`.
- OpenCode discovers every skill in a real session.
- A one-file auth change routes to Planned; a ten-file rename may stay Direct.
- A task cannot reach "done" with an unexplained `UNVERIFIED`.
- A security-triggering change runs the checklist.
- No numeric claim in README or npm metadata lacks a recorded run.
- The core works with every plugin absent.

## 12. Traceability

- Architecture choices: `project/v1-v2-comparison.md` (C1–C16).
- Governance decisions: `project/decisions.md`.
- Conflict outcomes: `project/spec-conflicts.md`.
- Runtime evidence: `project/runtime-compatibility.md`.
- Token analysis: `project/token-economics-analysis.md`.
- Delivery sequence: `project/implementation-plan.md`.
