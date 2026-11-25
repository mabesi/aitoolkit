# Source inventory — agent-kit

Date: 2026-11-25
Status: reconnaissance complete; implementation not started.

## Repository state

| Item | Finding |
|---|---|
| Working directory | `/home/plinio/Projetos/AI/agent-kit` |
| Git repository | **No.** `Is directory a git repo: no`. No branches, remotes, or history. |
| Tracked source code | None. No `package.json`, `bin/`, `lib/`, `templates/`, `tests/`. |
| Existing instructions | `AGENTS.md` (18 KB, project constitution). |
| Specifications | 4 files in `specs/` (2,089 lines total) — **local only, not versioned**. |
| Reference snapshots | `examples/` — populated locally, **not versioned** (see `project/reference-sources.md`). |
| Generated index | `graphify-out/` — detection done, graph build pending (see `project/graphify.md`). |
| Pre-existing user changes | None observed; directory was clean apart from the files above. |

## Specification files examined

| File | Lines | Role | Authored |
|---|---|---|---|
| `specs/01_relatorio-pacotes-agentes-ia-engenharia-design.md` | 190 | Market/reference research on agent skill packages | 2026-11-24 |
| `specs/02_spec_agent-kit.md` | 404 | Conversation transcript that produced the v1 proposal (includes Q&A that fixed the original requirements) | undated |
| `specs/03_universal_ai_agent_skill_kit_specification.md` | 177 | Formal v1.0.0 technical specification | 2026-11-24 |
| `specs/04_AnaliseCritica_Spec_Agent-Kit.md` | 1,319 | Critical review and proposed v2 architecture | undated (references 01 and 02/03) |

`02` is not only a specification: it contains the developer's answers to the
original requirements interview (sections 1–4 at lines 41–53). Those answers are
treated as developer decisions, not as an AI proposal:

- Priority runtime: **OpenCode**, but should serve the main market agents.
- Audience: **solo developers / small teams**, averse to oversized structures.
- Context pain: **long sessions and context resend**, other areas secondary.
- Code graph: acceptable to **outsource to Graphify** and act as a client.
- Task sizes: all, with focus on common solo/small-team work (small and medium).
- Growth: must accept scope growth via plugins.
- UI: functional **and** aesthetic; must de-characterize AI-made layouts.
- Success: speed without rework, clean architecture, original interfaces, lower
  cost per task — **and no misleading marketing**.

## Tooling verified in this environment

| Tool | Version / result |
|---|---|
| Node.js | v26.13.0 |
| npm | 12.2.2 |
| git | 2.43.0 |
| Graphify CLI | 0.9.118 (`/home/plinio/.local/bin/graphify`) |
| Graphify Python | `/home/plinio/.local/share/uv/tools/graphifyy/bin/python` |
| `GEMINI_API_KEY` / `GOOGLE_API_KEY` | **not set** — semantic extraction would fall back to host-agent subagents |
| npm `agent-kit` | HTTP 404 at 2026-11-25 → no package currently published |
| npm `@agent-kit/cli` | HTTP 404 |
| npm `forge-core` | HTTP 200 → **already taken** |

HTTP 404 is evidence that a name is not currently published. It is not a
reservation; the name must be re-checked at publication time and can be blocked
by npm policy or similarity rules.

## Missing inputs that materially affect the plan

1. **No developer decision between spec `03` (v1) and spec `04` (v2).** This is
   the blocking conflict documented in `project/spec-conflicts.md`.
2. **No chosen npm package identity.** `agent-kit` appears free, `forge-core` is
   taken, and no scope/organization has been named.
3. **No Graphify semantic-extraction budget decision**, because the corpus is
   10,147 files / 11.3M words and no Gemini key is configured.
4. **No target-project sample** to validate adapters against. Runtime
   compatibility must later be proven on real installations, not inferred from
   copied files.
