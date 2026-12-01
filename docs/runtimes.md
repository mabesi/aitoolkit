# Runtimes

agent-kit installs one canonical tree into `.agents/skills/`. OpenCode, Claude
Code, Codex, and Cursor have install paths. OpenCode, Codex, and Cursor are
verified end to end; Claude Code uses a shim and Antigravity remains unprobed.

## Discovery matrix

Documented behavior as of 2026-11-25:

| Runtime | Reads `.agents/skills/` | Native root | Status |
|---|---|---|---|
| OpenCode | Yes | `.opencode/skills/` | **Verified 2.4.0** |
| Claude Code | No | `.claude/skills/` | Shim installed; discovery unverified |
| Codex CLI / IDE | Yes | `.agents/skills/` | **Verified 0.172.0** (prompt and invocation) |
| Cursor | Yes | `.cursor/skills/` | **Verified 2026.12.01-2cce722** (login required) |
| Antigravity | Yes | `.agents/skills/` | Documented, not probed |
| Gemini CLI | Yes, alias | `.gemini/skills/` | Documented; legacy client |

Documentation is not proof. A runtime is called supported only after a recorded
discovery probe.

## OpenCode probe

On 2026-11-25, OpenCode 2.4.0 was run in a temporary project installed with
`agent-kit init --target all`.

- It listed all six skills present at the time.
- The `skill` tool loaded `ak-verify` (absorbed into `ak-review` since).
- The base directory reported by the tool was
  `.agents/skills/ak-verify` (the skill at the time), proving OpenCode chose the canonical tree over the
  `.claude` shim.

## Codex probe

On 2026-12-01, Codex CLI 0.172.0 rendered its model-visible prompt in a temporary
project installed with `agent-kit init --target codex`, using the local debug
command (no login and no model call):

```bash
codex debug prompt-input "probe"
```

- The prompt declared two skill roots: Codex's system root and the project's
  `.agents/skills/`.
- All eight `ak-*` skills were listed with descriptions.
- The `AGENTS.md` router block was present in the user message.
- The skill section was 3,524 characters with no truncation warning, well under
  Codex's ~2% context cap.

An authenticated invocation then confirmed the path end to end:

```bash
codex exec --json --ephemeral --skip-git-repo-check -s read-only \
  "From the skills listed in your instructions, which skill handles planning? \
   Open its SKILL.md and reply: SKILL=<id> HEADING=<first heading>"
```

The run read `.agent-kit/router.md`, `.agent-kit/profile.json`, and
`.agents/skills/ak-plan/SKILL.md`, then answered `SKILL=ak-plan HEADING=# ak-plan`.
Sandbox was read-only; usage was 28,936 input (24,192 cached) and 123 output
tokens.

## Cursor probe

On 2026-12-01, Cursor Agent CLI `2026.12.01-2cce722` was installed in a temporary
project installed with `agent-kit init --target cursor`. Sign-in is required even
for the read-only CLI; before authentication the command failed with
`Error: Authentication required`.

After sign-in:

```bash
cursor-agent -p --trust --mode ask --output-format stream-json \
  "From the skills available to you, which one handles planning? \
   Read its SKILL.md and reply: SKILL=<id> HEADING=<first heading>"
```

The event stream recorded `readToolCall` for `.agent-kit/router.md` and
`.agents/skills/ak-plan/SKILL.md` (with the file content returned), then answered
`SKILL=ak-plan HEADING=# ak-plan` in 5.5 s with 15,675 input / 411 output tokens.
The run used `--mode ask`, so it could not write.

## Claude Code shim

Claude Code does not read `.agents/skills/`. With `--target claude`, the installer
creates one relative symlink per skill:

```text
.claude/skills/ak-review -> ../../.agents/skills/ak-review
```

If symlinks are unavailable, it copies the directory and records a copied
fallback, which is preserved on uninstall unless `--force` is used.

## Precedence

- OpenCode gives `.opencode/skills` higher precedence than `.agents/skills`.
- Gemini/Antigravity give `.agents/skills` higher precedence than `.gemini/skills`.
- Claude Code has its own root only.

A duplicate ID can therefore shadow a skill silently, depending on the runtime.
The `ak-` prefix reduces collisions; `agent-kit doctor` reports duplicates.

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

Antigravity and Gemini CLI are **not** claimed as supported until a dated probe is
recorded. Claude Code runs through the symlink shim and is tracked separately.
