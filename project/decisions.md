# Decision log

Append-only record of project decisions. Each entry states the decision, the
reason, and its status. Do not rewrite history; supersede with a new entry.

Format: `D-NNN — date — title — status`.

---

## D-001 — 2026-11-25 — Only the package is versioned

**Decision:** `specs/`, `examples/`, and `graphify-out/` are local consultation
material. They are excluded from Git and from the npm package. Everything else —
package source, `docs/`, `project/` — is versioned.

**Rationale:** the references total ~282 MB and ~10.6k files, none of which the
package imports. They are inputs to design, not deliverables.

**Status:** settled.

## D-002 — 2026-11-25 — Repository private until M1

**Decision:** keep `mabesi/agent-kit` private until the M1 foundation is complete
and verified.

**Rationale:** `project/` contains internal analysis and third-party critique that
should not be public before the product has a defensible shape. Public visibility
is an external publication action and needs explicit approval.

**Status:** settled.

## D-003 — 2026-11-25 — English-only artifacts

**Decision:** README, documentation, code comments, and package metadata are in
English. No Portuguese README or translated documentation for now.

**Rationale:** consistent token efficiency and model adherence; avoids parallel
documentation drift.

**Status:** settled.

## D-004 — 2026-11-25 — Package identity `agent-kit`

**Decision:** the npm package and repository are named `agent-kit`.

**Evidence:** npm returned HTTP 404 on 2026-11-25 (not currently published).
`forge-core` is taken. A 404 is not a reservation; revalidate before publishing.

**Status:** settled, pending pre-publication revalidation.

## D-005 — 2026-11-25 — Canonical skill tree

**Decision:** install one canonical tree under `.agents/skills/`, with `ak-`
prefixed IDs. Claude Code receives a per-skill symlink shim under
`.claude/skills/`; other runtimes read the canonical tree directly.

**Evidence:** documented discovery on OpenCode, Codex, Cursor, Gemini CLI, and
Antigravity; Claude Code does not scan `.agents/skills/`. See
`project/runtime-compatibility.md`.

**Status:** working baseline (proposed, not formally approved).

## D-006 — 2026-11-25 — Architecture baseline

**Decision:** adopt the per-item recommendations in `project/v1-v2-comparison.md`:
seven skills, three modes, three memory files, verification in the core.

**Rationale:** the middle point between the v1 surface and the v2 mechanisms keeps
the package small while closing the rework and verification gaps.

**Status:** working baseline (proposed, not formally approved). A change requires a
new entry here.

## D-007 — 2026-11-25 — Graphify is optional and deferred

**Decision:** do not build the full graph now. Keep `project/graphify.md` as the
reproducible record and treat a scoped build as an optional navigation aid.

**Rationale:** the corpus is 22× the runbook file threshold and 5.6× the word
threshold. Specs are only four files and have already been read in full; the value
is concentrated in cross-document discovery inside `examples/`. See the value
assessment in `project/graphify.md`.

**Status:** settled for the full build; scoped build pending a developer go/no-go.

## D-008 — 2026-11-25 — Lean operating contract

**Decision:** replace the original `AGENTS.md` with a short, project-specific
contract. The mandatory preparation workflow it described has been executed and is
recorded in `project/`.

**Rationale:** the original file was a preparation manual, not an operating
contract. Keeping it would duplicate decisions and invite drift.

**Status:** settled.
