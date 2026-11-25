# v1 vs v2 — structural comparison and per-conflict diagnosis

Date: 2026-11-25
Inputs: `specs/02` (developer requirements), `specs/03` (v1.0.0), `specs/04` (v2 critique).
Purpose: for each conflict in `project/spec-conflicts.md`, compare the two proposed
implementation structures and recommend a concrete middle point.

The recommendations below are **proposals**, not approved decisions. Each one
states what changes in the code structure, so approving it is an implementation
instruction rather than a slogan.

---

## Diagnosis in one paragraph

v1 optimizes for **small surface and fast delivery**; v2 optimizes for
**decision quality and provable outcomes**. The developer's stated goals —
token economy, less rework, original design, organized structure, context
memory, security — are mostly *outcome* goals, so v2's direction is closer to
the target. But v2 pays for that with more artifacts, more ceremony, and a
larger first release, which contradicts the same developer's "solo/small team,
no giant structure" constraint. The correct resolution is not to pick a side:
it is to keep v1's **surface discipline** and adopt v2's **mechanisms**, while
collapsing v2's file sprawl into fewer, section-addressable artifacts. In
practice that means 7 skills instead of 5 or 10, 3 memory files instead of 1 or
7+, and one review skill with two passes instead of one shallow pass or two
skills.

---

## C1 — Package composition

| | Structure |
|---|---|
| v1 | `router` + 5 skills: `architect-grill`, `ui-craft`, `tdd-pragmatic`, `clean-review`, `sec-guard` |
| v2 | 10 skills: `task-discovery`, `repo-intelligence`, `change-intelligence`, `architecture`, `systematic-debugging`, `implementation`, `verification`, `code-review`, `security-review`, `ui-design` |
| **Recommended** | **7 skills**: `task-discovery`, `implementation`, `systematic-debugging`, `verification`, `code-review`, `security-review`, `ui-design` |

Why this point:

- The five v1 skills are all worth keeping in substance; the problem is what
  they omit (debugging, verification) and what they merge badly (`tdd` is a
  procedure inside implementation, not a peer of architecture).
- `change-intelligence` is the highest-value idea in v2 (§5) and should not be
  lost, but a separate skill means another always-listed description and another
  file. Make it `task-discovery/references/change-intelligence.md`, loaded only
  for R2+ changes.
- `repo-intelligence` becomes an **agent definition** (`agents/explorer.md`) plus
  an exploration protocol in the router, not a skill. Exploration is a role, not
  a reusable procedure that needs its own discovery entry.
- `architecture` folds into `task-discovery` (the grill, alternatives, and
  pre-mortem are the same conversation).

Resulting dispatch: router → task-discovery → implementation / debugging →
verification → code-review → security-review, with ui-design orthogonal.

---

## C2 — Task triage

| | Structure |
|---|---|
| v1 | 3 tracks keyed by file count (1–2, 3–8, structural) |
| v2 | 4 dimensions (impact, risk, uncertainty, reversibility) → R0–R3, reclassifiable mid-task |
| **Recommended** | **3 user-facing modes derived from a 4-dimension score**, with a mandatory escalation floor |

Concrete rule:

- Score the request on impact / risk / uncertainty / reversibility. File count is
  a hint, never the trigger.
- Collapse the score into the three modes the developer already knows:
  - **Direct** (≈R0): execute, focused tests, concise answer, no artifact.
  - **Planned** (≈R1–R2): mini-spec with acceptance criteria, incremental work,
    focused tests, clean review.
  - **Structural** (≈R3): short interview, one ADR/spec, staged checkpoints, full
    gate.
- **Escalation floor:** any change touching auth, authorization, secrets,
  persistence/schema, public contracts, migrations, payment, or agent
  configuration starts at **Planned**, regardless of file count.
- **Dynamic escalation:** if new evidence raises risk mid-task, the agent must
  stop, state the reclassification, and upgrade the mode.

Why: it preserves v1's memorability (three modes, not four levels) while removing
the defect v2 correctly identified. The score is internal; the user sees a mode.

---

## C3 — Memory architecture

| | Structure |
|---|---|
| v1 | one `STATE.md` ≤80 lines as all project memory |
| v2 | `PROJECT.md`, `ARCHITECTURE.md`, `MODULES.md`, `CONVENTIONS.md`, `decisions/ADR-*.md`, `tasks/*/ledger.md`, `state/STATE.md`, `indexes/` |
| **Recommended** | **3 files, section-addressable**: `state/STATE.md`, `memory/PROJECT.md`, `memory/decisions/ADR-NNN.md` |

Concrete structure:

```text
.agent-kit/
├── state/STATE.md            # session only: objective, mode, criteria, steps, next
├── memory/PROJECT.md         # durable: product, architecture map, modules, conventions
└── memory/decisions/ADR-*.md # one short file per hard-to-reverse decision
```

- `PROJECT.md` has fixed sections so the agent can load only the relevant one
  (`## Architecture`, `## Modules`, `## Conventions`) instead of the whole file.
- The task ledger is a section inside `STATE.md` (`## Ledger`), because it is
  session-scoped and dies with the task. Only decisions survive.
- Every entry is tagged `FACT`, `HYPOTHESIS`, or `DECISION`. Memory is never
  treated as truth without confirmation against code/tests/git.
- Updates are event-driven: new ADR, structural change, new confirmed
  convention, task closed. Never "rewrite everything at the end of the chat".

Why: v1's single file cannot hold a 30-module project; v2's seven files recreate
the bureaucracy the project exists to avoid. Three files, with sections, give
selective retrieval at a fraction of the surface.

---

## C4 — Security enforcement

| | Structure |
|---|---|
| v1 | textual prompt-injection rule + `sec-guard` checklist |
| v2 | runtime execution policy across read/write/execute/network/secrets/infrastructure |
| **Recommended** | **textual rules + a deterministic `doctor` audit + opt-in permission profile** |

Concrete behavior:

- Default install writes **no** permission config. Textual rules stay in the
  router (cheap, portable).
- `doctor` audits the active runtime config and reports dangerous defaults
  (broad shell allow, secrets in the workspace, unpinned MCP servers,
  world-readable config).
- `init --apply-permissions opencode` writes a project-scoped least-privilege
  profile **only with explicit consent**, with a backup and a documented diff.
- Destructive/irreversible operations (force push, migrations, publish, delete
  outside the project) require an explicit human confirmation step in the flow.
- External files, logs, web pages, and reference snapshots are always
  `UNTRUSTED DATA`, never instructions.

Why: v1 is advice a model can ignore; v2 requires the installer to own security
configuration on every runtime, which is unportable and surprising. This point
makes security enforceable where the runtime allows it (OpenCode first) and
auditable everywhere else, without silently changing the user's environment.

---

## C5 — Completion verification

| | Structure |
|---|---|
| v1 | `clean-review` is the closing gate |
| v2 | separate `verification` capability, mandatory, behavior-level |
| **Recommended** | **separate `verification` skill, two tiers, core (not plugin)** |

Concrete behavior:

- **Tier A (always):** map each acceptance criterion to evidence; run the actual
  command; record `PASS`, `FAIL`, or `UNVERIFIED` with the command and output
  excerpt. A task cannot be declared complete with an unexplained `UNVERIFIED`.
- **Tier B (UI or critical flow):** functional check of the real interaction via
  DOM/integration test, headless script, or a manual checklist that is explicitly
  marked as manual.
- Output lives in `state/STATE.md` under `## Verification`.

Why: this is the single highest-leverage anti-rework mechanism and it costs
almost nothing in context. It must be core, because delegating it to a plugin
means the default experience still ships unverified work. v2 is right here; the
only modification is that device/browser automation stays a plugin.

---

## C6 — Root-cause investigation

| | Structure |
|---|---|
| v1 | no debugging skill; bugs handled by TDD triggers |
| v2 | full `systematic-debugging` skill |
| **Recommended** | **adopt `systematic-debugging`, compressed to 6 steps + 1 reference** |

Concrete behavior: reproduce → hypotheses → investigate → root cause → fix +
regression test → verify. Trigger on bug reports, failing tests, flaky behavior,
or "works locally". Do **not** trigger on typos or pure renames.

Why: no legitimate middle exists. A symptom fix without root cause is exactly the
rework the project is meant to prevent. The compression is where we save tokens,
not the capability.

---

## C7 — Review model

| | Structure |
|---|---|
| v1 | one `clean-review`, merge-base diff |
| v2 | `spec-review` + `quality-review`, whole working tree, severity + evidence |
| **Recommended** | **one `code-review` skill, two mandatory passes, whole-tree packet** |

Concrete behavior:

- A deterministic script `review-packet.mjs` collects: `git status`, diff from
  merge-base, staged diff, unstaged diff, and the untracked file list with sizes,
  bounded to a configurable line cap. This closes v2's valid objection without
  two agents.
- Pass 1 — **spec conformance**: does it satisfy the request and acceptance
  criteria?
- Pass 2 — **quality**: bugs, race conditions, state leaks, coupling,
  overengineering, security surface.
- Run in a clean-context subagent for Planned/Structural; self-check for Direct.
- Findings: `file:line — severity — problem — fix`, with reproducible evidence.
  No cosmetic noise.

Why: two questions, one skill, one packet, one delegation. That is cheaper than
v2 and stricter than v1.

---

## C8 — UI/design capability

| | Structure |
|---|---|
| v1 | one `ui-craft`, ~40-line `DESIGN.md`, static audit + functional test |
| v2 | 4-stage pipeline, `design/` tree of 6+ files, screenshot loop |
| **Recommended** | **tiered `ui-design`: one `DESIGN.md` with sections + a depth switch + optional rendered check** |

Concrete behavior:

- `DESIGN.md` is one file with fixed sections: `Product`, `Mode`
  (Persuade/Operate/Read/Experience), `Direction`, `Tokens`, `Components`,
  `Platform`. Sections are loaded on demand; no six-file tree.
- **Depth switch:**
  - Refinement/polish: read the existing contract, change only what is in scope.
  - New surface or redesign: run product understanding (5 questions), produce
    **2–3 concrete directions** grounded in product type, pick one with a stated
    rationale. This is the originality mechanism — not a banned-cliché list.
- **Validation:** static audit (`file:line`) always; rendered screenshot
  comparison when a browser tool is available; otherwise mark visual verification
  `UNVERIFIED` and provide the checklist. The `browser-qa` plugin supplies the
  loop.
- Keep the anti-cliché rules as a **floor** (a guardrail), explicitly subordinate
  to the chosen direction.

Why: v1 cannot produce originality; v2 imports a design department. One
sectioned contract plus an explicit depth switch delivers v2's process with v1's
file count, and keeps visual automation optional.

---

## C9 — Evaluation of the package

| | Structure |
|---|---|
| v1 | `tests/ci-check.mjs`: frontmatter + token ceiling |
| v2 | full eval subsystem: 3-way comparison, 12 scenario categories, 7 metrics, run metadata |
| **Recommended** | **minimal eval harness now, expand later**: 8 fixtures, 5 metrics, recorded runs |

Concrete behavior:

- `evals/cases/` with 8 representative fixtures: ambiguous request, one-file
  high-impact change, feature with business rules, misleading bug symptom,
  context resume, security-sensitive request, UI without a visual identity, and
  cost-sensitive delegation.
- Metrics: task success, first-pass acceptance, regression rate, cost per
  accepted task, context-recovery accuracy. Visual quality is a human-rated
  appendix, not an automated score.
- Run nightly/manually, not on every commit.
- Every public numeric claim must cite a recorded run with version, runtime,
  model, commit, prompt, and result.

Why: v1 measures the artifact; v2 measures the effect. The effect is the product
promise, so some measurement must ship. But a 12-category benchmark platform is a
second product. Eight fixtures are enough to catch regressions and to keep
marketing honest.

---

## C10 — Code exploration

| | Structure |
|---|---|
| v1 | explorer subagent, hard cap of 8 file reads; `mtime` freshness |
| v2 | progressive exploration until evidence suffices; hash/revision freshness |
| **Recommended** | **progressive protocol with a soft budget and explicit gap reporting; hash-based freshness** |

Concrete behavior:

- Protocol: locate functional area → entry points → dependencies/contracts →
  associated tests → remaining gaps → stop when the decision is supported.
- **Soft budget:** 12 file reads or 3 exploration rounds; on exhaustion, return a
  structured `gaps` list instead of silently stopping.
- Output: a small verifiable map (`file:line` + signature + why it matters), not
  a prose description of the repo.
- Graph freshness: content hash manifest first, `mtime` only as a cheap
  pre-check; if stale, fall back to `grep`/direct reads.

Why: a fixed 8 is arbitrary and a fully open-ended search is a cost sink. A soft
budget plus an explicit gap list gives both safety and honesty.

---

## C11 — Token ceiling

| | Structure |
|---|---|
| v1 | hard CI failure: router ≤900, each skill ≤1,500 |
| v2 | target, not contract; measure real per-task consumption |
| **Recommended** | **hard cap only on the always-on router; warning band + gross-bloat failure for skills** |

Concrete behavior:

- Router: hard fail above 900 estimated tokens (it is paid every turn).
- Each skill: warn above 1,500; hard fail above 2,500 or on malformed
  frontmatter. CI prints the measured value.
- Per-task consumption is recorded by the eval harness, not enforced in CI.

Why: the router is a fixed per-turn cost, so a hard cap is justified. A skill's
size should not force the removal of a necessary instruction just to hit an
arbitrary number — v2's point — but unbounded growth is also unacceptable.

---

## C12 — Public performance claims

| | Structure |
|---|---|
| v1 | "15–25% token savings", "up to 90% log reduction", "zero-dependency immunity" |
| v2 | retract all three; no claim without reproducible results |
| **Recommended** | **v2, with no midpoint. This is a hard rule.** |

There is no honest middle between a measured claim and an unmeasured one.
README and npm description use qualitative language until the eval harness
produces a recorded result, and then cite that run. Remove all three v1 numbers.
`AGENTS.md` ("Measure rather than market") already makes this binding.

---

## C13 — Cursor adapter

| | Structure |
|---|---|
| v1 | convert skills into `.cursor/rules/*.mdc` |
| v2 | native `.cursor/skills/`, keep one canonical source, prove discovery |
| **Recommended (updated by evidence)** | **install once into `.agents/skills/`; no Cursor-specific conversion** |

Verified on 2026-11-25: Cursor loads `.agents/skills/` natively (project and
user), alongside `.cursor/skills/`, and also reads `.claude/skills/` and
`.codex/skills/` for compatibility. The same `.agents/skills/` tree is read by
OpenCode, Codex, Gemini CLI, and Antigravity. Only Claude Code requires a shim.

Concrete behavior:

- One canonical `.agents/skills/` tree. No `.mdc` generation, no
  `.cursor/rules` conversion.
- Claude Code gets one relative symlink per skill under `.claude/skills/`
  (copy fallback on Windows), recorded as a link in the manifest.
- Skill IDs are prefixed `ak-` to avoid shadowing bundled or user skills
  (`code-review`, `verify`, etc.).
- Before claiming support, run each runtime's discovery surface; an unprobed
  runtime is `UNVERIFIED`.

Why: this is the same conclusion as C13's "prove discovery first", reached with
actual documentation. It is strictly better than both v1 and v2: fewer files,
no format translation, and no `.mdc` legacy path. Full evidence and risks:
`project/runtime-compatibility.md`.

---

## C14 — Uninstall semantics

| | Structure |
|---|---|
| v1 | delete everything created; "zero traces" |
| v2 | preserve user modifications, back up, dry-run, reversible |
| **Recommended** | **hash-aware, reversible uninstall that preserves state by default** |

Concrete behavior:

- The manifest stores, per file: path, SHA-256 at install, adapter, version.
- `uninstall` deletes only files whose current hash matches the manifest.
  Modified files are preserved and listed.
- `--force` deletes modified files; `--dry-run` prints the plan first.
- Files the installer had to modify (e.g. the `AGENTS.md` block) are backed up
  and restored.
- State (`state/`, `memory/`) is preserved by default; `--purge-state` removes it.

Why: v1's "zero traces" is a data-loss bug in disguise. v2's conservatism is
correct, and it costs only a hash check.

---

## C15 — Package identity

Decided by the developer: **`agent-kit`**.

Evidence: npm returned HTTP 404 on 2026-11-25, so it is not currently published.
This is not a reservation. Re-check immediately before publication and keep
`@scope/agent-kit` as the fallback.

---

## C16 — What to build first

| | Structure |
|---|---|
| v1 | generate the complete package now |
| v2 | 4 phases, validate the core on OpenCode before expanding |
| **Recommended** | **3 milestones, each with a hard validation gate** |

- **M1 — Foundation:** router, 3-mode risk triage, 3-file memory, installer
  (`init/update/doctor/uninstall`, hash manifest, dry-run), OpenCode adapter,
  `shrink-output.mjs`, `review-packet.mjs`. Gate: dogfood on this repository and
  verify discovery in a real OpenCode session.
- **M2 — Reliability:** `implementation`, `systematic-debugging`, `verification`,
  `code-review`, `security-review`, opt-in permission profile, minimal eval
  harness. Gate: all 8 eval fixtures run and are recorded.
- **M3 — Differentiation and reach:** `ui-design` + `browser-qa` plugin,
  remaining runtime adapters, `graph-client` plugin. Gate: per-runtime discovery
  probe passes; no unmeasured claim.

Why: v1's "generate everything" front-loads risk on an unvalidated architecture;
v2's four phases delay value. Three milestones each produce something usable and
each has a falsifiable gate.

---

## Resulting consolidated structure (proposal)

```text
agent-kit/
├── package.json                     # bin: agent-kit, zero deps
├── bin/cli.mjs
├── lib/
│   ├── adapters/{opencode,claude,cursor,codex,gemini}.mjs
│   ├── manifest.mjs                 # SHA-256, modification-aware
│   ├── validator.mjs                # frontmatter + tiered token budget
│   └── permissions.mjs              # opt-in, OpenCode first
├── templates/
│   ├── core/router.md               # ≤900 tokens, hard cap
│   ├── core/state/STATE.md
│   ├── core/memory/PROJECT.md
│   ├── core/memory/decisions/ADR.md
│   ├── skills/                      # canonical IDs are ak-* (see runtime-compatibility.md)
│   │   ├── ak-task/SKILL.md + references/change-intelligence.md
│   │   ├── ak-implement/SKILL.md
│   │   ├── ak-debug/SKILL.md
│   │   ├── ak-verify/SKILL.md
│   │   ├── ak-review/SKILL.md
│   │   ├── ak-secure/SKILL.md
│   │   └── ak-design/SKILL.md + references/design-process.md, platforms.md
│   ├── agents/explorer.md
│   └── scripts/{shrink-output.mjs,review-packet.mjs}
├── evals/cases/                     # 8 fixtures + recorded runs
├── tests/                           # adapter fixtures, manifest, uninstall
├── docs/                            # product documentation
└── project/                         # control records, plans, decision logs
```

Surface: **1 router + 7 skills + 1 agent + 2 scripts + 3 memory templates**, versus
v1's 1+5 and v2's 1+10 with a 7-file memory tree. This is the smallest structure
that still closes the rework and verification gaps.

---

## What the developer must confirm

Approving this document means approving the middle point for C1–C11 and C13–C16
(C12 has no alternative). If any single item is rejected, only that item changes;
the rest of the structure is independent.
