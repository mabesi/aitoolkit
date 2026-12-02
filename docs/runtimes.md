# Runtimes

aitoolkit installs one canonical tree into `.agents/skills/`. OpenCode, Codex,
Cursor, and Antigravity are verified end to end. Gemini CLI discovers the tree,
but its individual client is retired server-side. Claude Code uses a shim and
cannot be probed here: no entitlement and no trial.

## Discovery matrix

Documented behavior as of 2026-11-25:

| Runtime | Reads `.agents/skills/` | Native root | Status |
|---|---|---|---|
| OpenCode | Yes | `.opencode/skills/` | **Verified 2.4.0** |
| Claude Code | No | `.claude/skills/` | Shim installed; unverified (no entitlement, no trial) |
| Codex CLI / IDE | Yes | `.agents/skills/` | **Verified 0.172.0** (prompt and invocation) |
| Cursor | Yes | `.cursor/skills/` | **Verified 2026.12.01-2cce722** (login required) |
| Antigravity | Yes | `.agents/skills/` | **Verified 1.5.21** (CLI, read-only) |
| Gemini CLI | Yes, alias | `.gemini/skills/` | **Discovery verified 0.71.1**; invocation retired |

Documentation is not proof. A runtime is called supported only after a recorded
discovery probe.

## OpenCode probe

On 2026-11-25, OpenCode 2.4.0 was run in a temporary project installed with
`aitoolkit init --target all`.

- It listed all six skills present at the time.
- The `skill` tool loaded `atk-verify` (absorbed into `atk-review` since).
- The base directory reported by the tool was
  `.agents/skills/atk-verify` (the skill at the time), proving OpenCode chose the canonical tree over the
  `.claude` shim.

## Codex probe

On 2026-12-01, Codex CLI 0.172.0 rendered its model-visible prompt in a temporary
project installed with `aitoolkit init --target codex`, using the local debug
command (no login and no model call):

```bash
codex debug prompt-input "probe"
```

- The prompt declared two skill roots: Codex's system root and the project's
  `.agents/skills/`.
- All eight `atk-*` skills were listed with descriptions.
- The `AGENTS.md` router block was present in the user message.
- The skill section was 3,524 characters with no truncation warning, well under
  Codex's ~2% context cap.

An authenticated invocation then confirmed the path end to end:

```bash
codex exec --json --ephemeral --skip-git-repo-check -s read-only \
  "From the skills listed in your instructions, which skill handles planning? \
   Open its SKILL.md and reply: SKILL=<id> HEADING=<first heading>"
```

The run read `.aitoolkit/router.md`, `.aitoolkit/profile.json`, and
`.agents/skills/atk-plan/SKILL.md`, then answered `SKILL=atk-plan HEADING=# atk-plan`.
Sandbox was read-only; usage was 28,936 input (24,192 cached) and 123 output
tokens.

## Cursor probe

On 2026-12-01, Cursor Agent CLI `2026.12.01-2cce722` was installed in a temporary
project installed with `aitoolkit init --target cursor`. Sign-in is required even
for the read-only CLI; before authentication the command failed with
`Error: Authentication required`.

After sign-in:

```bash
cursor-agent -p --trust --mode ask --output-format stream-json \
  "From the skills available to you, which one handles planning? \
   Read its SKILL.md and reply: SKILL=<id> HEADING=<first heading>"
```

The event stream recorded `readToolCall` for `.aitoolkit/router.md` and
`.agents/skills/atk-plan/SKILL.md` (with the file content returned), then answered
`SKILL=atk-plan HEADING=# atk-plan` in 5.5 s with 15,675 input / 411 output tokens.
The run used `--mode ask`, so it could not write.

## Gemini CLI probe

On 2026-12-01, Gemini CLI 0.71.1 was installed and run in a temporary project
installed with `aitoolkit init --target opencode`. The temp folder must be trusted
or project skills are skipped.

```bash
gemini skills list
```

All eight `atk-*` skills were listed as enabled, each pointing to
`.agents/skills/<id>/SKILL.md`. Discovery works.

Invocation does not: after a successful personal Google sign-in,
`gemini -p ... --approval-mode plan` exited before any model call with:

> This client is no longer supported for Gemini Code Assist for individuals. To
> continue using Gemini, please migrate to the Antigravity suite of products.

Gemini CLI is therefore discovery-only, not a supported invocation target.

## Antigravity probe

Antigravity CLI 1.5.21, already installed and authenticated, ran the same task in
the same project with `--mode plan` (read-only):

```bash
agy -p="...which skill handles planning? Read SKILL.md..." \
  --mode plan --output-format stream-json
```

The event stream recorded `read_file` for `.aitoolkit/router.md`,
`.aitoolkit/profile.json`, and `.agents/skills/atk-plan/SKILL.md`; the answer was
`SKILL=atk-plan HEADING=# atk-plan` in 7.7 s (14,937 input / 1,031 output). This is
the verified Gemini-family runtime.

## Claude Code probe

Claude Code 2.1.334 was installed on 2026-12-01. Two fixtures were prepared:
`--target claude` (canonical tree plus `.claude/skills` symlinks) and
`--target opencode` (canonical tree only). The shim was correct:
`.claude/skills/atk-plan -> ../../.agents/skills/atk-plan`.

The probe could not run: `claude auth login` reached the account plan screen,
which does not include Claude Code on the Free plan, and `claude auth status`
stayed `loggedIn: false`. A Pro/Max plan or Console/API billing is required, and
none is available here: no trial is offered and there is no alternate account.
Claude Code therefore stays unverified; the shim is kept but not claimed.

Static inspection of the 2.1.334 binary found `.agents/skills` only in a
Cursor-import path that copies into `.claude/skills`; that supports keeping the
shim but is not proof.

## Claude Code shim

Claude Code does not read `.agents/skills/`. With `--target claude`, the installer
creates one relative symlink per skill:

```text
.claude/skills/atk-review -> ../../.agents/skills/atk-review
```

If symlinks are unavailable, it copies the directory and records a copied
fallback, which is preserved on uninstall unless `--force` is used.

## Precedence

- OpenCode gives `.opencode/skills` higher precedence than `.agents/skills`.
- Gemini/Antigravity give `.agents/skills` higher precedence than `.gemini/skills`.
- Claude Code has its own root only.

A duplicate ID can therefore shadow a skill silently, depending on the runtime.
The `atk-` prefix reduces collisions; `aitoolkit doctor` reports duplicates.

## Instruction files

The router is referenced from a delimited block:

| Runtime | File |
|---|---|
| OpenCode | `AGENTS.md` |
| Claude Code | `CLAUDE.md` |
| Codex | `AGENTS.md` |
| Cursor | `AGENTS.md` |

Codex and Cursor also read `AGENTS.md`. Both probes observed the router block
reach the model. The installer deduplicates the shared AGENTS.md block.

## Not claimed

Gemini CLI is **not** claimed as an invocation target: its individual client is
retired server-side. Use Antigravity for the Gemini family. Claude Code runs
through the symlink shim and remains unverified: there is no entitlement and no
trial available.
