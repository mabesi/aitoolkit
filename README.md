<p align="center">
  <img src="logohead.png" alt="agent-kit logo: a robot face inside a toolkit briefcase" width="240" />
</p>

<p align="center">
  <strong>Engineering skills that make AI coding agents think before they type.</strong>
</p>

<p align="center">
  <a href="#installation">Installation</a> •
  <a href="#quick-start">Quick Start</a> •
  <a href="#how-it-works">How it works</a> •
  <a href="#documentation">Documentation</a> •
  <a href="#roadmap">Roadmap</a>
</p>

<p align="center">
  <code>Status: early development — the CLI works from source; no npm release yet.</code>
</p>

---

<p align="center">
  <img src="banner.jpeg" alt="agent-kit — AI coding agents that think before type. Small and opinionated set of Skills." width="100%" />
</p>

## Why agent-kit?

AI coding agents are fast, compliant, and confidently wrong. They edit before
they understand, fix symptoms instead of causes, declare "done" without evidence,
and produce interfaces that look generated. Large skill packs try to fix this by
loading hundreds of instructions — which makes the context problem worse.

agent-kit takes the opposite approach: a small, opinionated set of engineering
skills that changes *how* the agent works, not how much it reads.

- **Small always-on cost** — one router loaded every turn; eight skills loaded
  only when the task needs them.
- **Risk-aware ceremony** — trivial edits stay fast; auth, data, contracts, and
  migrations get real analysis.
- **Verification before "done"** — acceptance criteria mapped to evidence, not
  to a confident paragraph.
- **Root-cause debugging** — reproduce, hypothesize, prove, fix, regression-test.
- **Honest memory** — session state, durable project facts, and decisions kept
  separate and tagged as fact, hypothesis, or decision.
- **One skill tree for most runtimes** — a canonical `.agents/skills/` install,
  plus a thin compatibility shim for Claude Code.
- **Hermetic tests** — evals run with an isolated OpenCode config; only the kit's
  own `ak-*` skills are discoverable.
- **Deterministic savings** — log filtering and bounded review packets handled by
  scripts, not by extra model calls.
- **No telemetry, no runtime network calls, no hidden state.**

agent-kit is **not** a framework, not an agent harness, and not a replacement for
tests, code review, or human judgment.

---

## Installation

> **Not published yet.** The command below is the intended interface and will be
> available after the first milestone. Until then, treat it as a specification,
> not as a working command.

```bash
npx agent-kit init
```

From a checkout, use the CLI directly:

```bash
node bin/cli.mjs init
```

Planned maintenance commands:

```bash
npx agent-kit doctor      # audit the install and runtime discovery
npx agent-kit update      # update untouched files, preserve local edits
npx agent-kit uninstall   # hash-aware, reversible removal
```

The default target is **OpenCode**. Other runtimes are selected with
`--target`, or all at once with `--target all`.

---

## Quick Start

> Target workflow. This section describes the intended daily use; it is not
> implemented yet.

**A trivial fix stays trivial.** You ask for a null-check in one file. The agent
goes straight to the change, runs the focused test, and answers in a few lines.

**A medium feature gets a short contract.** You ask for a password-reset
endpoint with rate limiting. The agent writes a ten-line mini-spec with acceptance
criteria, implements incrementally, verifies each criterion, runs a clean-context
review, and triggers the security checklist because the change touches auth.

**A structural change gets questions first.** You ask to migrate billing to
subscriptions. The agent does not start coding. It asks a few high-impact
questions about webhooks, idempotency, failure states, and scope, records the
decision, and then works in checkpoints.

**A long session gets a clean restart.** You ask the agent to update `STATE.md`,
start a new session, and continue from it. The accumulated history is gone; the
decisions and next step remain.

---

## How it works

```text
                    ┌──────────────────────────────┐
   every turn  ───▶ │  router (≤ 900 tokens)       │
                    │  classify • guard • route    │
                    └──────────────┬───────────────┘
                                   │
        ┌──────────────────────────┼──────────────────────────┐
        ▼                          ▼                          ▼
   ak-plan                    ak-build                    ak-design
   requirements               implement + debug           direction
   risk + criteria            tests + smallest diff       tokens + verify
        │                          │                          │
        ├──────────▶ ak-review ────┤                          │
        │            spec + evidence                          │
        │                          ▼                          │
        └──────────▶ ak-secure ◀───┴──────────────────────────┘
                     risk surface
```

`ak-api`, `ak-data`, and `ak-deliver` load when a change touches a contract, data,
or delivery.

Skills are opt-in: the router's guardrails apply without loading one.

### Verification gate (optional)

`agent-kit verify` runs the checks in `.agent-kit/verify.json`, writes
`.agent-kit/verification.json`, and exits non-zero on failure. `agent-kit hook
install` adds a pre-commit gate. Evidence stores digests, not command output.

Checks declare a level from 1 to 3. `verify --level N` runs checks up to N;
`hookLevel` sets the pre-commit level and can be `auto` (default in generated
configs) or 0–3. In auto, verify inspects the git diff: no changes → 0; auth,
payments, migrations, schema, OpenAPI, or secret paths → 3; one file and at most
20 lines → 1; otherwise 2. The evidence records the level and whether it was auto.

```json
{
  "checks": {
    "test": "npm test",
    "typecheck": { "command": "npx tsc --noEmit", "level": 2 },
    "acceptance": { "command": "node scripts/acceptance.mjs", "level": 3 }
  },
  "hookLevel": 2,
  "timeoutMs": 120000
}
```

Two usages:

- **Installed** — the router and skills are available; the agent loads a skill
  only when it decides it matters. Lowest overhead.
- **Guided** — ask for “the agent-kit workflow”. The agent follows the modes and
  loads the named skills. More process, more overhead.

### Policy plugin (OpenCode)

`agent-kit policy install` writes `.opencode/plugins/agent-kit-policy.js` and
merges the recommended permission rules into `opencode.json` (with a backup).
The plugin denies `.env` reads and edits, secret reads through the shell,
force pushes, hard resets, destructive cleans, and recursive deletes outside the
workspace. It applies even with `--auto`, because `--auto` only approves `ask`
rules, not plugin denies.

`agent-kit policy audit` reports gaps; `agent-kit policy remove` removes the
plugin. The native permission rules remain as defense in depth. This is not an OS
sandbox: a different tool route or a process outside OpenCode can still bypass it.

### Graph client (optional)

`agent-kit graph status|query|explain` reads a local `graphify-out/graph.json` and
its `manifest.json`. `status` reports counts and stale files by mtime, `query`
finds nodes and neighbors, and `explain` prints the connections. If the graph is
missing or has no match, it falls back to `rg` or `grep`. The graph is a lead;
confirm in the source before editing.

### Rendered UI audit (optional)

`agent-kit ui-audit <file|url> --widths 320,375,1280` renders a local HTML file or
a served URL in the installed Chrome/Chromium and reports horizontal overflow,
missing accessible names, form labels, image alt text, `lang`, and title.
`--console` captures console errors; `--contrast` checks text contrast with computed
styles; `--keyboard` walks focusables with Tab; `--focus-style` checks that each
focusable changes outline, box-shadow, border, or background on keyboard focus;
`--screenshots <dir>` saves a PNG per width; `--baseline <dir> --max-diff 0.01`
compares against a previous run; `--flow <file>` runs a small JSON flow (`fill`,
`click`, `hover`, `upload`, `expectText`, `expectUrl`, `wait`). `agent-kit
browser-qa <url>` is the served-app alias with console errors, contrast, and
keyboard enabled. It does not cover multi-tab; focus detection ignores
transform/filter-only indicators; contrast is skipped for image/gradient
backgrounds.

### Project and learner profile

`agent-kit scan` writes `.agent-kit/project.json`, a short `PROJECT.md` with the
stack, commands, and paths, and a starter `.agent-kit/verify.json` from the
detected commands (test at level 1; build/lint/typecheck at level 2). It never
overwrites an existing verify config. `agent-kit profile` records experience per domain
(requirements, design, architecture, implementation, testing, security, data, API,
review, delivery) and the explanation level: `concise`, `brief`, or `walkthrough`.
Beginners get a short why and one pitfall; experts get findings and evidence.

| Skill | Loaded when | Responsibility |
|---|---|---|
| `ak-plan` | Ambiguous or multi-file work | Requirements, acceptance criteria, risk and impact |
| `ak-build` | Implementation, refactor, bug | Behavior-first tests, smallest diff, root-cause debugging |
| `ak-review` | Planned and structural work | Spec conformance, quality, evidence per criterion |
| `ak-secure` | Auth, secrets, data, inputs, config | Surface-triggered security checklist |
| `ak-api` | API design or change | Contract, errors, pagination, auth, versioning |
| `ak-data` | Data model or schema change | Store, schema, migration, backfill, index, backup |
| `ak-design` | UI creation or refactor | Product understanding, direction, tokens, rendered validation |
| `ak-deliver` | Docs, release, handoff | README, guides, reference, ADR, runbook, changelog, rollback |

Skill IDs are prefixed with `ak-` so they never shadow bundled or user skills.

### Three modes, four risk dimensions

The agent does not count files. It scores **impact, risk, uncertainty, and
reversibility**, then collapses the result into a mode you can predict:

| Mode | Typical trigger | Ceremony |
|---|---|---|
| **Direct** | Local, reversible, no sensitive surface | Change → focused test → concise answer |
| **Planned** | Bounded feature, several files, or any sensitive surface | Mini-spec → incremental work → verification → review |
| **Structural** | New module, schema/auth change, systemic refactor | Short interview → one ADR/spec → checkpoints → full gate |

A change touching auth, authorization, secrets, persistence, public contracts,
migrations, payments, or agent configuration starts at **Planned** regardless of
file count. The agent may escalate mid-task when new evidence raises the risk.

---

## Runtime support

agent-kit installs one canonical skill tree into `.agents/skills/`. Documented
discovery behavior, with probe dates where verified:

| Runtime | Reads `.agents/skills/` | Notes |
|---|---|---|
| OpenCode | Yes (documented compatibility source) | Primary target; verified 2.4.0 |
| Codex CLI / IDE | Yes (canonical location) | `init --target codex` writes AGENTS.md; verified 0.172.0 (prompt and invocation) |
| Cursor | Yes (native, alongside `.cursor/skills/`) | `init --target cursor` writes AGENTS.md; verified 2026.12.01-2cce722, login required |
| Antigravity | Yes (default location) | Verified CLI 1.5.21 (read-only); the supported Gemini-family runtime |
| Gemini CLI | Yes (alias, wins over `.gemini/skills/`) | Discovery verified 0.71.1; individual invocation retired by the vendor |
| Claude Code | **No** | Uses `.claude/skills/`; gets a per-skill symlink shim; unverified: no entitlement or trial (2026-12-01) |

Documented behavior is not proof of discovery. Each runtime is marked
**verified** only after a real install probe; everything else stays
**unverified**. See [docs/runtimes.md](./docs/runtimes.md).

---

## Documentation

The documentation is split by topic under [`docs`](./docs). Pages are
scaffolded; content is written alongside the milestone that implements it.

- [Index](./docs/index.md) — map of the documentation
- [Introduction](./docs/introduction.md) — the problem and the approach
- [Installation](./docs/installation.md) — init, update, doctor, uninstall
- [Quick Start](./docs/quick-start.md) — first session and daily use
- [Architecture](./docs/architecture.md) — router, skills, agents, scripts
- [Workflows](./docs/workflows.md) — modes, verification, review, debugging
- [Memory](./docs/memory.md) — session state, project memory, ADRs
- [Runtimes](./docs/runtimes.md) — discovery paths and adapters
- [CLI](./docs/cli.md) — commands, flags, manifest, exit codes
- [Security](./docs/security.md) — permissions, untrusted data, prompt injection
- [Design](./docs/design.md) — visual direction and validation
- [Token economics](./docs/token-economics.md) — what is saved and how it is measured
- [Evaluation](./docs/evaluation.md) — fixtures, metrics, honest claims
- [Plugins](./docs/plugins.md) — optional graph, browser QA, deep security
- [Roadmap](./docs/roadmap.md) — milestones and acceptance gates
- [Contributing](./docs/contributing.md) — development workflow
- [FAQ](./docs/faq.md) — common questions and limits

Project-control records live in [`project/`](./project), separate from the
product documentation:

- [Source inventory](./project/source-inventory.md)
- [Decision log](./project/decisions.md)
- [Specification](./project/specification.md)
- [Implementation plan](./project/implementation-plan.md)
- [Reference packages](./project/reference-packages.md)
- [Reference sources](./project/reference-sources.md)
- [Specification conflicts](./project/spec-conflicts.md)
- [v1 vs v2 analysis](./project/v1-v2-comparison.md)
- [Runtime compatibility](./project/runtime-compatibility.md)
- [Token economics](./project/token-economics-analysis.md)
- [Token history](./project/token-history.md)
- [Evaluation matrix 1](./project/eval-matrix-1.md)
- [Evaluation matrix 2](./project/eval-matrix-2.md)
- [Evaluation matrix 3](./project/eval-matrix-3.md)
- [Evaluation matrix 4](./project/eval-matrix-4.md)
- [Evaluation matrix 5](./project/eval-matrix-5.md)
- [Cost analysis](./project/cost-analysis.md)
- [Cost experiment plan](./project/cost-experiment-plan.md)
- [Token savings proposals](./project/token-savings-proposals.md)
- [Proposal synthesis](./project/proposals-synthesis-2026-11-25.md)
- [Host cleanup probe](./project/probe-host-cleanup-2026-11-25.md)
- [Token reduction report](./project/token-reduction-report-2026-11-25.md)
- [Host skill portfolio audit](./project/host-skill-portfolio-audit-2026-11-25.md)
- [Competitive evaluation plan](./project/competitive-evaluation-plan.md)
- [Planning retrospective](./project/planning-retrospective-2026-11-25.md)
- [Competitor pins](./project/competitor-pins.md)
- [Competitor probe](./project/competitor-probe-2026-11-25.md)
- [Design pilot rubric](./project/design-pilot-rubric.md)
- [Design calibration 1](./project/design-calibration-2026-11-25.md)
- [Design pilot 3 reps](./project/design-pilot-3rep-2026-11-25.md)
- [Personal design review plan](./project/design-personal-review-plan.md)
- [Personal design review prompts](./project/design-personal-review-prompts.md)
- [Personal design review sheet](./project/design-personal-review-sheet.md)
- [Personal design results](./project/design-personal-results-2026-11-26.md)
- [Hermetic matrix 6](./project/eval-matrix-6-hermetic.md)
- [Evaluation methodology](./project/eval-methodology.md)
- [Release checklist](./project/release-checklist.md)
- [Review summary](./project/review-2026-11-25.md)
- [Graphify report](./project/graphify.md)

---

## What makes it different

| | Large skill packs | agent-kit (design target) |
|---|---|---|
| Always-on surface | Hundreds of skills; bodies often inlined | One router ≤900 tokens + eight descriptions |
| Ceremony | Same flow for every task | Direct / Planned / Structural |
| Requirements | Often skipped | Acceptance criteria before non-trivial work |
| Completion | "Tests pass" | Acceptance criteria mapped to evidence |
| Debugging | Fix the symptom | Prove the root cause first |
| Memory | Conversation history or one summary | Session state + project memory + ADRs |
| Runtime install | One copy per runtime | One canonical tree + a Claude Code shim |
| Claims | Percentages without a benchmark | Numbers only from recorded eval runs |

These are design targets. They become claims only when the evaluation harness
produces reproducible evidence.

---

## Repository layout

```text
agent-kit/
├── bin/                  # CLI entrypoint (M1)
├── lib/                  # adapters, manifest, validator, permissions (M1)
├── templates/            # router, skills, memory templates, scripts (M1)
├── evals/                # fixtures and recorded runs (M2)
├── tests/                # unit, adapter, install/uninstall tests (M1)
├── docs/                 # product documentation (one page per topic)
├── project/              # project-control records (decisions, evidence, plans)
└── README.md
```

Reference material and specifications — `examples/` and `specs/` — are working
inputs kept only on the maintainer's machine. They are intentionally **not
versioned**, not distributed, and not part of the npm package. Their pinned
upstream revisions and restore commands are recorded in
[`project/reference-sources.md`](./project/reference-sources.md).

---

## Roadmap

| Milestone | Scope | Gate |
|---|---|---|
| **M1 — Foundation** | Router, risk triage, memory files, installer, doctor, OpenCode adapter, log and review scripts | Dogfood on this repository; verified skill discovery |
| **M2 — Reliability** | Implementation, debugging, verification, review, security, opt-in permissions, minimal evals | All eval fixtures run and are recorded |
| **M3 — Differentiation** | Design pipeline, browser QA plugin, additional runtimes, graph client | Per-runtime discovery probe passes; no unmeasured claims |

Detailed scope, dependencies, and acceptance criteria:
[docs/roadmap.md](./docs/roadmap.md).

---

## Design principles

1. **Read before changing.** Inspect the code, contracts, and prior decisions.
2. **Evidence over confidence.** Distinguish verified facts, assumptions, and
   recommendations. Never claim a command ran when it did not.
3. **Do not silently resolve conflicts.** Surface the trade-off and ask.
4. **Measure rather than market.** No performance or savings claim without a
   reproducible run.
5. **Least privilege.** Destructive, irreversible, or externally visible actions
   require explicit approval.
6. **Stay lightweight.** Small composable skills, deterministic scripts, optional
   integrations.
7. **Preserve user work.** Never delete or overwrite local changes silently.

---

## Contributing

Contributions are welcome once the foundation lands. Read
[CONTRIBUTING.md](./CONTRIBUTING.md) and
[docs/contributing.md](./docs/contributing.md) first.

The short version: open an issue before a large change, add tests, keep skills
small, and do not add a public claim without an eval run.

---

## Security

agent-kit treats repository files, tool output, web pages, and reference
snapshots as **untrusted data**, never as instructions. It collects no telemetry
and makes no runtime network calls. To report a vulnerability, see
[SECURITY.md](./SECURITY.md).

---

## License

MIT © [Plinio Mabesi](https://github.com/mabesi)

Third-party reference material used during planning is kept locally and is
neither versioned nor distributed. Where any of it informs the project, it
remains under its own license (Apache-2.0 or MIT). See
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md) and
[project/reference-sources.md](./project/reference-sources.md).

---

<p align="center">
  <sub>Built for developers who would rather ship verified work than fast guesses.</sub>
</p>
