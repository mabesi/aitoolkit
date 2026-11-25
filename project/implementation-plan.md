# Implementation plan

Status: active. Companion to `project/specification.md`.
Date: 2026-11-25.

## 1. Planning synthesis — ECC practices

| Practice | Decision | Reason |
|---|---|---|
| Plan artifact + explicit approval before coding | **Adopted** | Prevents premature implementation; cheap for medium/large work |
| Risk classification and escalation | **Adopted, adapted** | Four dimensions and an escalation floor, collapsed into three user modes |
| Compressed always-on rules per stack | **Adapted** | One small router; no per-language rule packs in the core |
| Separate plan / build / review / verify phases | **Adopted** | Maps to `ak-task` → `ak-implement` → `ak-review` → `ak-verify` |
| Large skill catalog (328 skills) | **Rejected** | Contradicts the solo/small-team, low-context goal |
| Full agent fleet (72 agents) | **Rejected** | One read-only `explorer` is enough; more agents add coordination cost |
| Hook-heavy automation | **Deferred** | Runtime-specific and fragile; opt-in permissions first |
| Continuous-learning system | **Deferred** | Valuable later; premature before the core is measured |
| Evaluation harness | **Adopted, minimized** | Eight fixtures and five metrics, not a benchmark platform |
| Persistent project memory | **Adapted** | Three files with sections instead of a seven-file tree |
| Blueprint-style multi-PR plans | **Deferred** | Useful for large projects; not needed for M1 |
| Adversarial review gate | **Adopted, simplified** | Clean-context review with two passes for Planned and Structural work |

## 2. Critical path

`manifest` → `init` → `doctor` → discovery probe → router → skills → verification
→ evaluation.

Nothing in M2 or M3 is a prerequisite for M1.

## 3. M1 — Foundation

| Work package | Deliverable | Acceptance |
|---|---|---|
| M1.1 Manifest | `lib/manifest.mjs` | SHA-256 per file, kind `file`/`symlink`, version, tamper detection |
| M1.2 Safe FS | write/backup/restore helpers | Refuses writes outside project root; never follows symlinks on delete |
| M1.3 Adapter: OpenCode | `lib/adapters/opencode.mjs` | Writes `.agents/skills`, `.agent-kit`, instruction block; idempotent |
| M1.4 Adapter: Claude shim | symlink + copy fallback | Link recorded; uninstall removes link only |
| M1.5 CLI | `bin/cli.mjs` | `init`, `update`, `doctor`, `uninstall`, `--dry-run`, stable exit codes |
| M1.6 Core content | router + 3 memory templates | Router under hard token cap; templates valid |
| M1.7 Scripts | `shrink-output.mjs`, `review-packet.mjs` | Deterministic; tested against fixtures |
| M1.8 Doctor | layout, frontmatter, budget, duplicate IDs | Reports shadowing across documented roots |
| M1.9 Tests | unit + install/uninstall | Fresh install → uninstall is byte-identical except preserved state |

Gate: dogfood on this repository; OpenCode discovery verified; router within cap;
install/uninstall idempotent.

## 4. M2 — Reliability

| Work package | Deliverable | Acceptance |
|---|---|---|
| M2.1 Skills | `ak-task`, `ak-implement`, `ak-debug`, `ak-verify`, `ak-review`, `ak-secure` | Each has a trigger, procedure, exit criteria, under budget |
| M2.2 Permissions | `init --apply-permissions opencode` | Project-scoped, backed up, diff printed, no silent change |
| M2.3 Verification records | `STATE.md` verification section | Criterion → command → result, `UNVERIFIED` supported |
| M2.4 Evaluation | `evals/` with 8 fixtures | All run and produce a record |
| M2.5 Regression guard | baseline comparison | A deliberate regression is detected |

Gate: all fixtures recorded; security-triggering change cannot pass without the
checklist.

## 5. M3 — Differentiation

| Work package | Deliverable | Acceptance |
|---|---|---|
| M3.1 Design skill | `ak-design` + `DESIGN.md` contract | Direction rationale required for new surfaces |
| M3.2 Browser QA | optional plugin | Rendered check when available; `UNVERIFIED` otherwise |
| M3.3 Runtimes | probes + adapters | Each claimed runtime has a dated probe |
| M3.4 Graph client | optional plugin | Hash freshness; falls back to grep |
| M3.5 Deep security | optional plugin | SAST integration without becoming a dependency |

Gate: per-runtime probe passes; core installs with every plugin absent.

## 6. Test strategy

- **Unit:** manifest, safe FS, validator, log filter, review packet.
- **Adapter fixtures:** expected tree and frontmatter per runtime.
- **Install lifecycle:** fresh install, second install, modified-file update,
  uninstall, uninstall with `--force`, `--keep-state`.
- **Content validation:** frontmatter, ID pattern, token budget, no host-specific
  canonical fields.
- **Evaluation:** eight fixtures, three runs, recorded metadata.

Tests run with `node --test`; no external dependencies. CI runs the same commands.

## 7. Risks

| Risk | Mitigation |
|---|---|
| Router too vague to change behavior | Fixture-based routing tests; explicit escalation floor |
| Skill naming collisions | `ak-` prefix; `doctor` duplicate-ID report |
| Claude Code shim breaks on Windows | Copy fallback, hash-tracked; probe on Windows |
| Installer damages user files | Dry-run, backups, hash-aware uninstall, refuse outside root |
| Ceremony on trivial tasks | Direct mode with a strict trigger; no artifact required |
| Token claims unproven | No numeric claim before recorded eval |
| Scope creep toward a framework | Non-goals in the spec; plugin boundary |
| Graph/reference drift | References are local and unversioned; graph never a source of truth |

## 8. Release plan

### Repository

- Private until the M1 gate passes.
- Public visibility is a separate, explicit approval.
- `main` is the default branch; Conventional Commits.

### npm package

- Name: `agent-kit` (revalidate immediately before publication).
- Keep `"private": true` and version `0.0.0` until the release milestone.
- Explicit `files` allowlist: `bin/`, `lib/`, `templates/`, `README.md`,
  `LICENSE`, `THIRD-PARTY-NOTICES.md`.
- Never include `specs/`, `examples/`, `graphify-out/`, `docs/`, `project/`,
  `tests/`, or `evals/`.
- Zero runtime dependencies; Node.js >= 18.
- Validate the packed tarball with `npm pack --dry-run` and a temporary install.

### CI gates

- Formatting and linting of source and templates.
- Unit and install-lifecycle tests.
- Skill frontmatter and token-budget validation.
- Adapter fixture checks.
- Tarball content assertion.
- No secrets; no network calls at runtime.

### Versioning and publication

- Semantic Versioning; `CHANGELOG.md` per release.
- Tag-driven release notes.
- Revalidate name, account access, 2FA, and trusted publishing.
- `npm publish`, public visibility, and GitHub releases each require explicit
  approval at the time.
- No performance, savings, or compatibility claim without a recorded run.

## 9. Resource decisions

- **Graph:** not built now. Targeted search is sufficient; the graph is optional at
  M1 if reference queries become frequent (`D-009`).
- **Documentation:** two planning documents instead of four (`D-010`).
- **Subagents:** used only for independent, parallel work. Exploration uses a
  soft budget; trivial tasks stay with the main agent.
- **Deterministic first:** log filtering, review packet, manifest, and validation
  are scripts, not model calls.

## 10. Local processing and Python

**Principle:** token savings come from moving work out of the model into
deterministic code, not from the language. Pick the language with the best
available library and the lowest deployment cost for that specific job.

**Constraint:** the npm core must stay Node-only. `npx agent-kit init` cannot
require Python, and `init`, `doctor`, and `uninstall` must work on a machine with
no Python installed.

Measured in this environment (2026-11-25): Node startup ~31 ms, Python 3.12.3
startup ~13.5 ms. The difference is irrelevant next to model latency, so startup
time is **not** a reason to choose Python.

| Task | Language | Verdict | Reason |
|---|---|---|---|
| Log/output compression | Node | **Core, done** | Regex and streams; no library advantage |
| Review packet / diff collection | Node | **Core** | `git` subprocess and string handling |
| Frontmatter and token validation | Node | **Core, done** | No parsing advantage in Python |
| Test selection from coverage | Node | **Core** | Parse lcov/JSON directly |
| Manifest, backup, uninstall | Node | **Core** | Filesystem and crypto are native |
| Python import/call/test map | Python (stdlib `ast`) | **Optional plugin** | `ast` is stdlib, zero third-party deps, and Node has no equivalent for Python code |
| PDF/OCR/document extraction | Python | **Optional plugin** | `pypdf`/`tesseract` are clearly stronger; declare the dependency and fall back |
| Local embeddings / semantic index | Python | **Deferred** | Powerful but heavy (model download, >100 MB); contradicts lightweight |
| Eval statistics and distributions | Python | **Dev-only** | `statistics`/`numpy` convenience; not shipped, no runtime dependency |
| Visual pixel diff | Node | **Core/plugin** | Playwright already provides screenshot comparison; add Python only if it proves insufficient |
| SAST / dependency scanning | External tool | **Plugin** | Call semgrep/trivy/gitleaks; do not reimplement them in Python |

### Rules for any Python component

1. It is an **external command**, never imported by Node.
2. It is **optional**. If Python or the library is missing, the flow degrades and
   states what was skipped; it never blocks the core.
3. Dependencies are declared, pinned, and never auto-installed.
4. Output is bounded and structured, so it actually replaces model reading.
5. It is tested on Linux, macOS, and Windows before being called supported.
6. It is never required by `init`, `doctor`, or `uninstall`.

### Highest-value candidate

`py-intel` — a stdlib-only Python script for Python repositories that maps
imports, definitions, references, and related tests, then returns a small
`file:line` map. It targets the most expensive part of the workflow (exploration)
without adding a third-party dependency. It is a plugin, not core, and only
activates when the project is Python and Python is available.

No savings claim is made for it until it is measured against the same exploration
task without the script.
