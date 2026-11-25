# CLI reference

> **Status:** structure only. Written in M1. Not implemented yet.

## Purpose

Define the command contract before implementation so tests and documentation
agree.

## Planned sections

1. **Global behavior** — non-interactive by default in CI, explicit prompts only
   in a TTY, stable exit codes.
2. **`agent-kit init`**
   - `--target <opencode|claude|cursor|codex|gemini|all>`
   - `--dry-run`
   - `--apply-permissions` (opencode target; refuses to overwrite an existing config)
   - `--git-exclude`
3. **`agent-kit update`**
   - `--force`
   - `--dry-run`
4. **`agent-kit doctor`**
   - `--strict`
   - `--json`
5. **`agent-kit plugin add|remove <name>`**
6. **`agent-kit uninstall`**
   - `--dry-run`
   - `--keep-state` (default behavior to be decided)
   - `--purge-state`
   - `--force`
7. **Exit codes** — 0 success, 1 unexpected error, 2 usage error, 3 validation
   failure, 4 conflict requires decision.
8. **Manifest schema** — path, SHA-256, kind (`file` | `symlink`), adapter,
   version, `modified_by_user` detection.
9. **Logging** — human-readable by default, `--json` for automation; never print
   secrets.
10. **Safety** — refuse to write outside the project root; refuse to follow
    symlinks on delete; refuse to overwrite unrelated files.

## Acceptance criteria

- Every command supports `--dry-run` where a write is possible.
- Invalid usage exits 2 before touching the filesystem.
- `uninstall` is idempotent.

## Open questions

- Command name: `agent-kit` versus a short alias.
- Whether `init` should be interactive on first run.
