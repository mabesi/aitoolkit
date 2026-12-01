# Runtimes

agent-kit installs one canonical tree into `.agents/skills/`. OpenCode, Claude
Code, Codex, and Cursor have install paths; OpenCode is verified end to end and
Codex is verified at prompt construction. Cursor awaits an authenticated probe.

## Discovery matrix

Documented behavior as of 2026-11-25:

| Runtime | Reads `.agents/skills/` | Native root | Status |
|---|---|---|---|
| OpenCode | Yes | `.opencode/skills/` | **Verified 2.4.0** |
| Claude Code | No | `.claude/skills/` | Shim installed; discovery unverified |
| Codex CLI / IDE | Yes | `.agents/skills/` | **Verified 0.172.0** at prompt construction |
| Cursor | Yes | `.cursor/skills/` | CLI installed; probe blocked on authentication |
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

This proves Codex discovers the canonical tree when building the prompt. It does
not prove a model invocation loads a skill; that remains unverified.

## Cursor probe

On 2026-12-01, Cursor Agent CLI `2026.12.01-2cce722` was installed and run in a
temporary project installed with `agent-kit init --target cursor`:

```bash
cursor-agent -p --trust --mode ask "list ak- skills"
```

The CLI stopped before any model call with
`Error: Authentication required. Please run 'agent login' first, or set CURSOR_API_KEY`.
The installed bundle does list `.agents/skills/` among its recognized skill roots,
but that is static inspection, not a discovery probe. Cursor remains
**unverified** until an authenticated run is recorded.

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

Codex and Cursor also read `AGENTS.md` according to their documentation. The Codex
prompt probe observed the block; Cursor has no observed run yet. The installer
deduplicates the shared AGENTS.md block.

## Not claimed

Cursor, Antigravity, and Gemini CLI are **not** claimed as supported until a dated
probe is recorded. Codex has a dated prompt-construction probe but no invocation
probe, so it is not yet claimed as fully supported.
