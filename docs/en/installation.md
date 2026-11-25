# Installation

> **Status:** structure only. Written in M1. The CLI is not implemented yet.

## Purpose

Define exactly what `agent-kit init` creates, what it modifies, and how it can be
removed without data loss.

## Planned sections

1. **Requirements** — Node.js version, supported operating systems, no external
   dependencies.
2. **Quick install** — `npx agent-kit init`, default target OpenCode.
3. **Target selection** — `--target opencode|claude|cursor|codex|gemini|all`.
4. **What is created**
   - `.agents/skills/ak-*/SKILL.md` (canonical tree);
   - `.claude/skills/ak-*` symlink shim when Claude Code is a target;
   - `.agent-kit/state/`, `.agent-kit/memory/`, `.agent-kit/manifest.json`;
   - a delimited block in `AGENTS.md`, `CLAUDE.md`, or `GEMINI.md`.
5. **What is never touched** — existing skills with different IDs, user files,
   global (`~`) configuration by default.
6. **`--dry-run`** — full plan before any write.
7. **Backups** — files modified by the installer are backed up and restorable.
8. **`update`** — updates only files whose hash still matches the manifest.
9. **`doctor`** — validates layout, frontmatter, token budget, duplicate IDs, and
   runtime discovery.
10. **`uninstall`** — hash-aware removal, symlinks removed without following,
    state preserved by default, `--purge-state` and `--force` documented.
11. **Windows notes** — symlink privilege and copy fallback.
12. **Troubleshooting** — skill not discovered, shadowed ID, malformed
    frontmatter.

## Acceptance criteria

- A fresh install and uninstall leave the project byte-identical to before,
  except for explicitly preserved state.
- A modified installed file is never deleted without `--force`.
- A second `init` does not duplicate blocks or files.

## Open questions

- Should state live in `.agent-kit/` or in a single visible directory?
- Default `--keep-state` on uninstall: yes or no?
