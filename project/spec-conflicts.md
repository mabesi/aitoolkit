# Specification conflict register

Date: 2026-11-25
Status: **open — developer decision required before implementation planning can be finalized.**

`AGENTS.md` forbids silently reconciling contradictory requirements. This
register lists every material conflict found while reading `specs/`. Each item
records the exact source locations, why the statements conflict, and what
implementation decision depends on it.

No conflict below has been resolved by the agent.

---

## The central conflict

`specs/03_universal_ai_agent_skill_kit_specification.md` presents a **v1.0.0
package of 5 skills + 1 router** as ready to build.

`specs/04_AnaliseCritica_Spec_Agent-Kit.md` reviews that package, argues it is
**not ready to implement**, and proposes a different **v2 architecture**.

The two documents disagree on architecture, not merely on wording. `04` line
1316 states explicitly:

> "Minha recomendação é não gerar ainda os arquivos da versão original. Primeiro,
> consolidar uma especificação V2 incorporando essas mudanças e definir os
> critérios de avaliação."

`03` line 178–183, embedded from the earlier proposal, says the opposite: the
specification "está fechada e pronta para virar código".

Because both are in `specs/`, neither can be treated as implicitly superseded.

---

## Conflict table

### C1 — Package composition

| | Source | Statement |
|---|---|---|
| A | `03` §3.1 RF-01 (L45–48), §4.1 (L88–101), §5.3 (L166–177) | Core router + **5 skills**: `architect-grill`, `ui-craft`, `tdd-pragmatic`, `clean-review`, `sec-guard`. |
| B | `04` §7.3 (L836–854) | Do not keep that structure. Use **10 skills**: `task-discovery`, `repo-intelligence`, `change-intelligence`, `architecture`, `systematic-debugging`, `implementation`, `verification`, `code-review`, `security-review`, `ui-design`. |

**Why it conflicts:** it changes the install surface, the router's dispatch
table, the token budget per skill, and every adapter fixture.
**Decision affected:** the entire `templates/skills/` tree and `manifest.json`.

### C2 — Task triage model

| | Source | Statement |
|---|---|---|
| A | `03` RF-01 (L46–48) | Three tracks keyed primarily by file count: 1–2 files, 3–8 files, new module/architecture. |
| B | `04` §2.1 (L48–59), §7.4 (L856–871) | File count must be an **auxiliary** indicator. Classify by **impact, risk, uncertainty, reversibility**, in levels **R0–R3**, and allow reclassification mid-task. |

**Why it conflicts:** a one-file auth change is R2/R3 under B and Fast-Track under
A. The router would behave oppositely on the same request.
**Decision affected:** `core/router.md` logic and every acceptance test.

### C3 — Memory architecture

| | Source | Statement |
|---|---|---|
| A | `03` RF-03 (L50), RNF-01, §5.3 (L171) | A single `STATE.md` of ≤80 lines is the memory of the project. |
| B | `04` §2.2 (L62–94), §8 (L873–986) | `STATE.md` is only session state. Add `PROJECT.md`, `ARCHITECTURE.md`, `MODULES.md`, `CONVENTIONS.md`, `decisions/ADR-*.md`, `tasks/*/ledger.md`, plus event-driven updates and selective retrieval. |

**Why it conflicts:** A claims 80 lines suffice for multi-month projects; B
argues that is structurally impossible and that memory must be layered.
**Decision affected:** what `init` creates, what `update` preserves, and how
`uninstall --keep-state` behaves.

### C4 — Security enforcement

| | Source | Statement |
|---|---|---|
| A | `03` RF-08 (L55), §5.3 (L170) | Prompt-injection defense is a textual instruction in the router; `sec-guard` is a checklist triggered by risky paths. |
| B | `04` §2.3 (L97–120) | Textual instructions are necessary but insufficient. Add a runtime **execution policy** separating read/write/execute/network/secrets/infrastructure, with explicit controls for destructive and irreversible operations. |

**Why it conflicts:** A is advisory; B requires the installer to write or
validate runtime permissions/hooks. That changes scope, portability, and the
meaning of "zero configuration".
**Decision affected:** whether agent-kit emits OpenCode permission config or
hooks at all, and what `doctor` audits.

### C5 — Completion verification

| | Source | Statement |
|---|---|---|
| A | `03` RF-07 (L54), §5.3 (L175) | A clean-context `clean-review` over the merge-base diff is the closing gate. |
| B | `04` §2.4 (L123–144), §7.3 (L846) | Add an explicit **`verification`** capability that checks acceptance criteria, integration contracts, critical flows, and real browser/device behavior. "Never declare a task complete because editing finished." |

**Why it conflicts:** A can pass with green unit tests and a clean diff; B
requires independent behavioral evidence.
**Decision affected:** definition of done; whether a browser/device plugin is
core or optional.

### C6 — Root-cause investigation

| | Source | Statement |
|---|---|---|
| A | `03` §3 (L110–151) | No debugging skill. Bugs are handled by `tdd-pragmatic` triggers. |
| B | `04` §2.7 (L203–241) | A `systematic-debugging` skill is required: reproduce → hypotheses → investigate → root cause → fix + regression test → verify. |

**Why it conflicts:** A permits symptom-level fixes; B forbids them.
**Decision affected:** router triggers and the bugfix flow.

### C7 — Review model

| | Source | Statement |
|---|---|---|
| A | `03` RF-07 (L54), §5.3 (L175) | One isolated `clean-review` on `git diff` since merge-base. |
| B | `04` §2.8 (L244–271) | Two independent reviews — `spec-review` (does it satisfy the request?) and `quality-review` (bugs, architecture, security) — over the **whole working tree**, with severity and reproducible evidence. Diff-from-merge-base alone misses untracked/staged/unstaged files and branches without a remote. |

**Why it conflicts:** one review cannot answer both questions reliably, and the
diff scope differs.
**Decision affected:** review agent(s), prompts, and evidence format.

### C8 — UI/design capability

| | Source | Statement |
|---|---|---|
| A | `03` RF-06 (L53), §5.3 (L173), `02` §3 | One `ui-craft` skill; a ~40-line `DESIGN.md`; static audit `file:line` + a required functional test. |
| B | `04` §4.1–4.2 (L338–495) | A four-stage design-intelligence pipeline (product understanding → exploration → design system → visual implementation & validation) with a multi-file `design/` tree and **rendered screenshot feedback**. Prohibiting clichés does not produce originality. |

**Why it conflicts:** A is a lint pass; B is a design process plus a visual
feedback loop that needs a capture tool.
**Decision affected:** `ui-craft`/`ui-design` scope and whether visual QA is
core or a plugin.

### C9 — Evaluation of the package itself

| | Source | Statement |
|---|---|---|
| A | `03` §4.1 (L111–112), `02` §1 | `tests/ci-check.mjs` validates frontmatter and token ceilings. Nothing measures whether agent-kit improves outcomes. |
| B | `04` §2.9 (L274–294), §10 (L1025–1124) | An `eval` subsystem is required from the start: compare no-kit / with-kit / reference package, across 12 scenario categories, with task success, regression rate, first-pass acceptance, cost per accepted task, context recovery, visual quality, false-positive rate, and reproducible run metadata. |

**Why it conflicts:** A tests the artifact; B tests the effect.
**Decision affected:** repository `evals/`, CI duration, and every public claim.

### C10 — Code exploration

| | Source | Statement |
|---|---|---|
| A | `03` §2.C (L96–98) | Explorer subagent with a hard budget of **8 file reads**; Graphify freshness checked by `mtime`. |
| B | `04` §2.6 (L175–200) | The 8-read cap is arbitrary; use progressive exploration until evidence is sufficient. `mtime` is insufficient for integrity; prefer hashes or revision identifiers. |

**Why it conflicts:** A truncates investigation mechanically; B continues until
gaps are closed.
**Decision affected:** explorer prompt, graph-client freshness check.

### C11 — Token ceiling as contract

| | Source | Statement |
|---|---|---|
| A | `03` RNF-01 (L59–62) | Hard limits: router ≤900 tokens, each SKILL.md ≤1,500 tokens; CI fails above them. |
| B | `04` §6.2 (L645–663) | Keep the core tiny, but do not treat 600–900 as a rigid promise; measure real per-task consumption and do not sacrifice necessary instructions to hit a number. |

**Why it conflicts:** A makes the ceiling a build gate; B makes it a target.
**Decision affected:** `validator.mjs` behavior and CI failure policy.

### C12 — Public performance claims

| | Source | Statement |
|---|---|---|
| A | `03` L5, §1, `02` L188–190, §5.3 | English saves ~15–25% tokens; log compression cuts up to 90%; zero dependencies means immunity to third-party vulnerabilities. |
| B | `04` §6.3 (L665–677) | Retract all three: none is backed by a benchmark for these models/texts, compression depends on output shape, and zero deps does not mean zero risk. |

**Why it conflicts:** A authorizes marketing claims; B and `AGENTS.md`
("Measure rather than market") forbid unmeasured claims.
**Decision affected:** README, npm description, and release notes.

### C13 — Cursor adapter

| | Source | Statement |
|---|---|---|
| A | `03` §4.1 (L92–99), §5.2 (L156) | Generate `.cursor/rules/agent-kit-core.mdc` and `agent-kit-ui.mdc`; skills are converted to rules. |
| B | `04` §6.1 (L628–641) | Cursor supports native skills in `.cursor/skills/`; the `.mdc`-only conversion is outdated. Keep one canonical source with per-runtime adapters proven by discovery/activation tests. |

**Why it conflicts:** different install target and different artifact format.
**Decision affected:** `adapters/cursor` and its fixtures.
**Resolution evidence (2026-11-25):** both are partly outdated. Cursor reads
`.agents/skills/` natively, as do OpenCode, Codex, Gemini CLI, and Antigravity.
Only Claude Code does not. Recommended: one canonical `.agents/skills/` tree plus
a Claude Code symlink shim, with `ak-`-prefixed IDs. See
`project/runtime-compatibility.md`.

### C14 — Uninstall semantics

| | Source | Statement |
|---|---|---|
| A | `02` L249, `03` §5.1 (L148) | `uninstall` reads the manifest, deletes everything created, and leaves "zero rastros". |
| B | `04` §6.4 (L679–697) | Never delete files the developer modified afterwards. Preserve user changes, back up, support `--dry-run`, and prefer reversible uninstall. |

**Why it conflicts:** A is destructive by design; B is conservative.
**Decision affected:** manifest schema, backup directory, and uninstall tests.

### C15 — Package identity

| | Source | Statement |
|---|---|---|
| A | `02` L59, L188, L229 | Package called `forge-core / agent-kit`; published as `agent-kit`; CLI `npx agent-kit`. |
| B | `04` §11 (L1132–1140) | "O nome definitivo ainda precisa ser escolhido e verificado"; example `@scope/agent-kit`. |

**Why it conflicts:** A fixes a name; B says it is undecided.
**Evidence gathered:** `agent-kit` returned HTTP 404 on npm (not currently
published); `@agent-kit/cli` 404; `forge-core` returned HTTP 200 (taken).
**Decision affected:** `package.json`, `bin`, README, release workflow.

### C16 — What to build first

| | Source | Statement |
|---|---|---|
| A | `03` L178–183 | Generate the complete package now. |
| B | `04` §12 (L1183–1244), §13 (L1297–1319) | Build in 4 phases, validate the core on OpenCode before expanding to other runtimes. |

**Why it conflicts:** A is a single delivery; B is staged with a validation gate.
**Decision affected:** milestone plan and acceptance criteria.

---

## Developer decisions already fixed (not open)

These come from the developer's own answers in `specs/02_spec_agent-kit.md`
(L41–53) and the project constitution. They are inputs, not proposals:

1. OpenCode is the first runtime, but market agents must be supported.
2. Audience: solo developers and small teams; no oversized structure.
3. Long sessions / context resend are the primary pain.
4. Graphify may be an optional external client; not a core dependency.
5. All task sizes matter; small and medium are the focus.
6. Scope must be able to grow through plugins.
7. UI must be functional and aesthetic, and must not look AI-generated.
8. Success = speed without rework, clean architecture, original interfaces,
   lower cost per task, **and honest marketing**.
9. Artifacts in English.
10. No external publication without explicit approval.

---

## Options for the developer

### Option 1 — Adopt v2 (`spec 04`) as the new baseline

Consolidate `03` + `04` into a new `specs/05_spec_agent-kit-v2.md`, then plan and
build against it.

- **Pros:** resolves all 16 conflicts coherently; matches the developer's
  anti-rework and quality goals; makes evaluation part of the product.
- **Cons:** larger initial scope; the first usable version arrives later; more
  design work before code.

### Option 2 — Build v1 (`spec 03`) as written, defer v2

Treat `04` as a backlog for a later major version.

- **Pros:** fastest path to something installable; smallest surface.
- **Cons:** knowingly ships the gaps `04` identifies (no verification, no
  debugging, weak memory, advisory-only security); contradicts "measure rather
  than market" while retaining the unverified 15–25%/90% claims.

### Option 3 — Hybrid: v1 surface, v2 mechanisms

Keep the lightweight 5-skill surface and token discipline, but incorporate the
non-negotiable v2 mechanisms: risk-based triage, layered memory (minimal viable
subset), independent verification, systematic debugging, conservative installer,
and an eval harness. Defer full design-intelligence and multi-runtime breadth.

- **Pros:** preserves the solo/small-team promise while closing the highest-risk
  gaps; phased delivery.
- **Cons:** requires a written merge of two specifications, so there is still a
  consolidation step; some v2 items must be explicitly deferred.

**Agent recommendation (not a decision):** Option 3, then evolve toward Option 1.
It keeps the product honest and small while refusing to ship the specific gaps
that cause rework — which is the stated reason the project exists.

---

## Decision log

### 2026-11-25 — Graphify scope

**Decision:** defer the graph build until the architecture baseline is approved.
**Rationale:** the corpus is 10,147 files / 11.3M words (22× the runbook file
threshold) and no `GEMINI_API_KEY` is configured, so a full semantic build is an
unapproved cost. Recorded in `project/graphify.md`.

### 2026-11-25 — Package identity (C15)

**Decision:** `agent-kit`.
**Evidence:** npm HTTP 404 on 2026-11-25 (not currently published). Not a
reservation; re-check before publication. Fallback: `@scope/agent-kit`.

### 2026-11-25 — Reference material is local-only

**Decision:** `specs/` and `examples/` are **not versioned**. They remain on the
maintainer's disk as working inputs; the repository contains only the agent-kit
project.
**Rationale:** the combined snapshots are ~282 MB across ~10.6k files of
third-party tests, docs, demos, and assets that the project never imports. The
reproducible record is the pinned revision list in `project/reference-sources.md`.
**Deviation note:** this supersedes the `AGENTS.md` guidance to preserve the
example copies in the repository. `AGENTS.md` itself was not edited; the
deviation is recorded here.

### 2026-11-25 — Architecture baseline

**Decision:** not yet made. The developer requested a per-item structural
comparison with a recommended middle point for each conflict.
**Output:** `project/v1-v2-comparison.md` (C1–C16, each with v1 structure, v2
structure, recommended middle point, and rationale).

## Status

Architecture remains open, but the blocking work is now a **single confirmation**
of the per-item recommendations in `project/v1-v2-comparison.md`, not an open-ended
choice. Independent work already completed: repository inventory, reference
snapshots, license check, Graphify detection. No architecture or code has been
committed. Graph build deferred by developer decision.
