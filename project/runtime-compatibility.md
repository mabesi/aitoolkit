# Runtime compatibility — skill discovery

Date: 2026-11-25
Question: can agent-kit ship only `.agents/skills/` instead of a
runtime-specific adapter per model?

**Answer: yes for most runtimes, but not for all. `.agents/skills/` should be the
single canonical install target, with one thin compatibility shim for Claude
Code.** This is not "specializing per model"; it is the minimum required by the
one runtime that does not scan the shared convention.

## Evidence matrix

Checked against official documentation on 2026-11-25, plus one independent live
probe where noted.

| Runtime | Reads project `.agents/skills/` | Reads user `~/.agents/skills/` | Native skill root | Notes |
|---|---|---|---|---|
| **OpenCode** | **Yes** — documented "Project compatibility" source; **verified 2.4.0 on 2026-11-25** | **Yes** | `.opencode/skills/` | Precedence is lower than `.opencode/skills`. Skills are advertised by ID + name + description only; body loads on demand. |
| **Codex CLI / IDE** | **Yes** — canonical | **Yes** | `.agents/skills/` | Scans from CWD to repo root, then user, admin (`/etc/codex/skills`), system. Initial skill list capped at ~2% of context (8,000 chars if unknown), so descriptions may be shortened. **Prompt and invocation probes passed on 0.172.0, 2026-12-01.** |
| **Cursor** | **Yes** — native, listed alongside `.cursor/skills/` | **Yes** | `.cursor/skills/` | Also loads `.claude/skills/` and `.codex/skills/` for compatibility. `name` is required and must match the folder. **Invocation probe passed on `2026.12.01-2cce722`, 2026-12-01; login required.** |
| **Gemini CLI** | **Yes** — documented alias, and it **wins** over `.gemini/skills/` in the same scope | **Yes** | `.gemini/skills/` | Product is being replaced by Antigravity CLI for unpaid/Google One tiers since 2026-06-18. **Discovery probe passed on 0.71.1; invocation refused for individuals, 2026-12-01.** |
| **Antigravity** | **Yes** — default location | n/a (uses `~/.gemini/config/skills/`) | `.agents/skills/` | Backward compatible with `.agent/skills`. App, CLI, and IDE surfaces. **Invocation probe passed on CLI 1.5.21, 2026-12-01.** |
| **Claude Code** | **No** — not documented and not observed | **No** | `.claude/skills/` | Live probe on v2.1.300 (2026-10-15): `.agents/skills` fixtures were not discovered; moving them to `.claude/skills` made them appear. Feature request #66352 covers user-level support. **v2.1.334 probe blocked on 2026-12-01: the Free plan does not include Claude Code; no trial or alternate account.** |

### What the standard actually says

The Agent Skills specification defines the *inside* of a skill directory
(`SKILL.md`, frontmatter, optional `scripts/`, `references/`, `assets/`). It does
**not** mandate the containing directory. The client implementation guide
recommends scanning both the client's native root and `.agents/skills/` as the
cross-client interoperability convention. So `.agents/skills/` is a strong
emerging convention, not a guaranteed standard path. Compatibility still depends
on each client's implementation.

## Recommended installation model

### One canonical tree

The npm package ships exactly one copy:

```text
templates/skills/
├── ak-task/SKILL.md
├── ak-implement/SKILL.md
├── ak-debug/SKILL.md
├── ak-verify/SKILL.md
├── ak-review/SKILL.md
├── ak-secure/SKILL.md
└── ak-design/SKILL.md      # planned for M3
```

`init` materializes it once into `.agents/skills/`. That single tree covers
OpenCode, Codex, Cursor, Gemini CLI, and Antigravity.

### One compatibility shim, not an adapter

Claude Code needs `.claude/skills/`. Do not duplicate the content:

```text
.claude/skills/ak-review -> ../../.agents/skills/ak-review   (relative symlink)
```

- Claude Code documents that a skill folder in a project location may be a
  symlink to a directory elsewhere on disk, and it loads the target once.
- On Windows without symlink privilege, fall back to a copy and record both
  paths and hashes in the manifest. Use a directory junction where available.
- `uninstall` must remove the link itself, never recurse through it.

### Namespaced skill IDs

Short generic IDs collide in practice: Claude Code ships bundled `code-review`
and `verify`; users already have `security-review`, `tdd-workflow`, and
`frontend-patterns` installed. A project skill with the same name replaces the
bundled command.

Use an `ak-` prefix for every skill ID (`ak-review`, `ak-verify`, `ak-secure`,
`ak-design`, `ak-debug`, `ak-task`, `ak-implement`). This:

- avoids shadowing bundled or user skills;
- makes origin obvious in every runtime's `/skills` list;
- makes `doctor` collision detection and `uninstall` unambiguous;
- satisfies Cursor's requirement that `name` match the folder;
- satisfies OpenCode's ID pattern `^[a-z0-9]+(-[a-z0-9]+)*$`.

### What still needs per-runtime specialization

Using `.agents/skills` removes the *skill file* adapter. It does not remove the
genuinely runtime-specific surfaces:

| Surface | OpenCode | Claude Code | Codex | Cursor | Gemini/Antigravity |
|---|---|---|---|---|---|
| Always-on instructions | `AGENTS.md` | `CLAUDE.md` | `AGENTS.md` | `.cursor/rules/` or `AGENTS.md` | `GEMINI.md` / rules |
| Permissions | `opencode.json` permissions | `settings.json` | `config.toml` | Cursor settings | settings / policies |
| Subagents | native agent files | `agents/` | limited | custom subagents | subagents |

The router text can be identical; the file it is written into cannot. That is a
two-line insertion, not a format translation.

## Open risks and required checks

1. **Silent shadowing in OpenCode.** `.opencode/skills` wins over
   `.agents/skills`. An older install or a user skill with the same ID hides
   agent-kit's version. `doctor` must scan every documented root and report
   duplicate IDs.
2. **Shadowing in Gemini CLI / Antigravity.** `.agents/skills` wins over
   `.gemini/skills` in the same scope, so agent-kit can shadow a user's own
   skill. The `ak-` prefix makes this unlikely; still report collisions.
3. **Claude Code may change.** The absence of `.agents/skills` support is
   observed on v2.1.300 and undocumented. Re-probe on upgrade; if support lands,
   the shim can be removed with no content change.
4. **Windows symlinks.** Directory symlinks may require Developer Mode or
   elevation. Copy fallback must be hash-tracked separately from symlinks.
5. **Codex context cap.** With many skills, Codex shortens descriptions first and
   may omit skills with a warning. Eight skills is well below the risk zone, but
   descriptions must front-load the trigger.
6. **Gemini CLI product transition.** Targeting "Gemini CLI" may be targeting a
   retired client for part of the audience. Antigravity reads the same
   `.agents/skills`, so the canonical layout survives the transition; the
   adapter name should be `gemini`/`antigravity`, not two content copies.
7. **No token savings from this choice.** Directory choice does not change the
   context cost. Cost is controlled by progressive disclosure and the number of
   skills. The `.agents` decision saves **maintenance drift and disk**, not
   tokens. ECC ships 1,089 `SKILL.md` files largely because it materializes
   many runtime copies; that is the failure mode being avoided.

## Recorded probes

### OpenCode 2.4.0 — 2026-11-25 — PASS

Setup: throwaway project under `/tmp/opencode/ak-discovery` with
`agent-kit init --target all`, which produced `.agents/skills/ak-*` and the
`.claude/skills/ak-*` symlink shim.

Command:

```bash
opencode run --model opencode-go/deepseek-v4.1-flash --archived --auto \
  --format json "Discovery check... list ak- skills; load ak-verify"
```

Result:

- The model listed all six IDs: `ak-debug`, `ak-implement`, `ak-review`,
  `ak-secure`, `ak-task`, `ak-verify`.
- The `skill` tool loaded `ak-verify` successfully. The returned payload named
  `base directory: /tmp/opencode/ak-discovery/.agents/skills/ak-verify`, proving
  OpenCode selected the canonical `.agents` definition over the `.claude` shim.
- No file reads or shell commands were used by the model for the listing.

Tokens reported by the run (observation, not a controlled benchmark): first step
75,085 input / 39 output; second step 588 input / 79 output with 77,056 cached.

### Codex CLI 0.172.0 — 2026-12-01 — PASS

Setup: throwaway project `/tmp/opencode/ak-probe-codex` with
`agent-kit init --target codex`.

Command (local; no login, no model call):

```bash
codex debug prompt-input "probe"
```

Result:

- Skill roots in the rendered prompt: `r0` = `~/.codex/skills/.system`,
  `r1` = `/tmp/opencode/ak-probe-codex/.agents/skills`.
- All eight `ak-*` skills were listed: `ak-plan`, `ak-build`, `ak-review`,
  `ak-secure`, `ak-api`, `ak-data`, `ak-design`, `ak-deliver`.
- The `AGENTS.md` `agent-kit` router block appeared in the user message.
- The skills section was 3,524 characters with no truncation warning, below the
  ~2% context cap.

Authenticated invocation (after `codex login --device-auth`):

```bash
codex exec --json --ephemeral --skip-git-repo-check -s read-only \
  "From the skills listed in your instructions, which skill handles planning? \
   Open its SKILL.md and reply: SKILL=<id> HEADING=<first heading>"
```

Result:

- Event stream: one `command_execution` ran
  `cat .agent-kit/router.md && cat .agent-kit/profile.json && cat /tmp/opencode/ak-probe-codex/.agents/skills/ak-plan/SKILL.md`.
- Final message: `SKILL=ak-plan HEADING=# ak-plan`.
- Usage: 28,936 input (24,192 cached), 123 output. Sandbox `read-only`,
  `--ephemeral`; no files changed.

Limits: one task, one skill, default model with low reasoning. `debug
prompt-input` is a debug surface and may change between versions. The probe proves
discovery and access, not behavior across every skill.

### Cursor Agent CLI 2026.12.01-2cce722 — 2026-12-01 — PASS

Setup: throwaway project `/tmp/opencode/ak-probe-cursor` with
`agent-kit init --target cursor`.

Authentication: the CLI requires sign-in even for a read-only run. Before login
it failed with `Error: Authentication required. Please run 'agent login' first, or
set CURSOR_API_KEY`. After `cursor-agent login`:

```bash
cursor-agent -p --trust --mode ask --output-format stream-json \
  "From the skills available to you, which one handles planning? \
   Read its SKILL.md and reply: SKILL=<id> HEADING=<first heading>"
```

Result:

- The stream recorded `readToolCall` for
  `/tmp/opencode/ak-probe-cursor/.agent-kit/router.md` and
  `.agents/skills/ak-plan/SKILL.md` (limit 30), returning the file contents.
- Final text: `SKILL=ak-plan HEADING=# ak-plan`.
- 5.5 s, 15,675 input / 411 output, 7,168 cache-read tokens.

Supplementary static inspection: the installed bundle
`~/.local/share/cursor-agent/versions/2026.12.01-2cce722/7000.index.js` lists
`.agents/skills/` among recognized skill roots (`.cursor/skills/`,
`.claude/skills/`, `.codex/skills/`, `.grok/skills/`, `.agents/skills/`).

Limits: `--mode ask` is read-only; write/shell behavior under Cursor was not
probed. One task and one skill.

### Gemini CLI 0.71.1 — 2026-12-01 — DISCOVERY PASS, INVOCATION BLOCKED

Setup: throwaway project `/tmp/opencode/ak-probe-gemini` with
`agent-kit init --target opencode` (canonical `.agents/skills/` tree).

Discovery, after marking the temp folder trusted:

```bash
gemini skills list
```

All eight `ak-*` skills were listed as enabled, each with a `Location` under
`/tmp/opencode/ak-probe-gemini/.agents/skills/<id>/SKILL.md`. The command needed
the folder trusted; in an untrusted folder it skips project agents.

Invocation, after a successful Google sign-in as a personal account:

```bash
gemini -p "From the skills available to you, which one handles planning? ..." \
  --approval-mode plan --output-format stream-json
```

Result: exit 1 before any model call:

> This client is no longer supported for Gemini Code Assist for individuals. To
> continue using Gemini, please migrate to the Antigravity suite of products:
> https://antigravity.google

So discovery works, but the individual Gemini CLI client is retired server-side.
It is not claimed as a supported invocation target.

### Antigravity CLI 1.5.21 — 2026-12-01 — PASS

Setup: same throwaway project and canonical tree. The CLI was already installed
at `~/.gemini/bin/agy` and authenticated.

Command:

```bash
agy -p="From the skills available to you, which one handles planning? \
  Read its SKILL.md and reply: SKILL=<id> HEADING=<first heading>" \
  --mode plan --output-format stream-json
```

Result:

- Event stream: `read_file` on `.agent-kit/router.md`,
  `.agent-kit/profile.json`, and `.agents/skills/ak-plan/SKILL.md`.
- Final response: `SKILL=ak-plan HEADING=# ak-plan`.
- 7.7 s, 1 turn, 14,937 input / 1,031 output (906 thinking, 11,821 cache-read).
- `--mode plan` is read-only.

Limits: one task and one skill. The Antigravity CLI shares the Gemini-family
config root but has its own binary and auth; the retired Gemini CLI is separate.

### Claude Code 2.1.334 — 2026-12-01 — BLOCKED (plan entitlement)

Setup: native install at `~/.local/bin/claude`; two throwaway projects,
`/tmp/opencode/ak-probe-claude` (`--target claude`, canonical tree plus
`.claude/skills` symlinks) and `/tmp/opencode/ak-probe-claude-canonical`
(`--target opencode`, canonical tree only).

The install and shim are correct:
`.claude/skills/ak-plan -> ../../.agents/skills/ak-plan`.

`claude auth login` reached the account plan screen, which offers no Claude Code
access on the Free plan. `claude auth status` stayed `loggedIn: false`, so no
model call or discovery probe could run. A Console/API-billing account or a
Pro/Max plan is required. No trial is offered and no alternate account is
available (user-confirmed 2026-12-01), so the probe cannot run in this
environment.

Supplementary static inspection of the 2.1.334 binary: `.claude/skills` appears
62 times; `.agents/skills` appears 4 times, all in a Cursor-import path that
copies skills into `.claude/skills` and explicitly skips symlinked `.agents`
trees. That is consistent with the v2.1.300 finding that `.agents/skills` is not a
native discovery root, but it is **not** a probe. The shim stays.

## Verification plan

Per `AGENTS.md`, file placement is not proof of discovery. Remaining runtimes:

1. Claude Code: no action available. There is no entitlement, no trial, and no
   alternate account; revisit only if an entitled account appears.
2. Record runtime version, date, and result in this file.
3. Treat any runtime not probed as `UNVERIFIED`, never as "supported".

Codex, Cursor, and Antigravity are closed as of 2026-12-01. Gemini CLI is closed
for discovery and blocked for invocation by the vendor's individual-tier
retirement.

## Sources

- OpenCode skills docs — discovery table, precedence, progressive disclosure.
- OpenAI Codex "Build skills" — `.agents/skills` repo/user/admin/system, 2% context cap.
- Cursor "Agent Skills" — `.agents/skills` and `.cursor/skills`, compatibility roots, `name` must match folder.
- Gemini CLI "Agent Skills" — discovery tiers, `.agents/skills` alias precedence.
- Google Antigravity "Agent skills" — defaults to `.agents/skills`, `.agent/skills` backward compatibility.
- Claude Code "Extend Claude with skills" — `.claude/skills` locations; no `.agents/skills` listed.
- `agentskills.io` client implementation guide — spec does not mandate the containing directory; `.agents/skills` recommended for interoperability.
- Independent probe: Harness Notes, Claude Code 2.1.300, 2026-10-15.
