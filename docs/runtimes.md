# Runtimes

agent-kit installs one canonical tree into `.agents/skills/`. Only OpenCode and
Claude Code have a dedicated install path today.

## Discovery matrix

Documented behavior as of 2026-11-25:

| Runtime | Reads `.agents/skills/` | Native root | Status |
|---|---|---|---|
| OpenCode | Yes | `.opencode/skills/` | **Verified 2.4.0** |
| Claude Code | No | `.claude/skills/` | Shim installed; discovery unverified |
| Codex CLI / IDE | Yes | `.agents/skills/` | Documented, not probed |
| Cursor | Yes | `.cursor/skills/` | Documented, not probed |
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

Codex and Cursor also read `AGENTS.md` in common setups, but that has not been
probed here.

## Not claimed

Codex, Cursor, Antigravity, and Gemini CLI are **not** claimed as supported until a
dated probe is recorded.
