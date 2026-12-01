# Runtimes

agent-kit installs one canonical tree into `.agents/skills/`. OpenCode, Claude
Code, Codex, and Cursor have install paths; only OpenCode is discovery-verified.

## Discovery matrix

Documented behavior as of 2026-11-25:

| Runtime | Reads `.agents/skills/` | Native root | Status |
|---|---|---|---|
| OpenCode | Yes | `.opencode/skills/` | **Verified 2.4.0** |
| Claude Code | No | `.claude/skills/` | Shim installed; discovery unverified |
| Codex CLI / IDE | Yes | `.agents/skills/` | Install path added; discovery unverified |
| Cursor | Yes | `.cursor/skills/` | Install path added; discovery unverified |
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
| Codex | `AGENTS.md` |
| Cursor | `AGENTS.md` |

Codex and Cursor also read `AGENTS.md` according to their documentation, but that
has not been probed here. The installer deduplicates the shared AGENTS.md block.

## Not claimed

Codex, Cursor, Antigravity, and Gemini CLI are **not** claimed as supported until a
dated probe is recorded. Codex and Cursor have install paths, not verified
discovery.
