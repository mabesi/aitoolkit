# Runtimes

> **Status:** structure only. Written in M1. Evidence gathered 2026-11-25.

## Purpose

Document where each runtime discovers skills, what agent-kit installs, and how
compatibility is proven.

## Planned sections

1. **Canonical layout** — one `.agents/skills/` tree, `ak-`-prefixed IDs.
2. **Discovery matrix**

| Runtime | `.agents/skills/` | Native root | Notes |
|---|---|---|---|
| OpenCode | Yes (compatibility) | `.opencode/skills/` | Native root wins on duplicate ID |
| Codex CLI / IDE | Yes (canonical) | `.agents/skills/` | Initial list context-capped |
| Cursor | Yes (native) | `.cursor/skills/` | `name` must match folder |
| Antigravity | Yes (default) | `.agents/skills/` | Backward compatible with `.agent/skills` |
| Gemini CLI | Yes (alias) | `.gemini/skills/` | Alias wins; legacy client |
| Claude Code | No | `.claude/skills/` | Symlink shim required |

3. **Claude Code shim** — relative symlink per skill; copy fallback on Windows;
   link recorded in the manifest and never followed on uninstall.
4. **Instruction files** — `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`; delimited block,
   idempotent insertion, backup and restore.
5. **Frontmatter portability** — the safe subset and the host-specific overlays.
6. **Discovery probes** — exact command or UI path per runtime, with version and
   date recorded.
7. **Failure modes** — silent shadowing, nested skill scanning differences,
   duplicate names, context caps.
8. **Compatibility claims** — what "supported" means and why unprobed runtimes
   stay unverified.

## Acceptance criteria

- One skill file, no per-runtime content copies.
- Every claimed runtime has a recorded probe with version and date.
- `doctor` reports duplicate IDs across all documented roots.

## Open questions

- Should OpenCode install natively into `.opencode/skills/` for precedence?
- How long to keep the Gemini CLI target after the Antigravity transition?
