# CLI reference

Status: implemented for **OpenCode** and **Claude Code**. Other runtimes are
planned and are not claimed as supported.

## Commands

| Command | Purpose |
|---|---|
| `init` | Install skills, router, memory templates, scripts, and the instruction block |
| `update` | Update installed files whose hash still matches the manifest |
| `doctor` | Audit the installation, skills, token budget, and permission profile |
| `uninstall` | Hash-aware removal of installed files and instruction blocks |

Global flags: `--help`, `--version`.

## `init`

```bash
agent-kit init [--target <opencode|claude|all>] [--dry-run] [--apply-permissions]
```

- `--target` is repeatable and accepts a comma-separated list.
- Default target: `opencode`.
- `all` means `opencode` + `claude`.
- `--dry-run` prints the plan and writes nothing.
- `--apply-permissions` writes the OpenCode least-privilege profile. It requires
  the `opencode` target and refuses to overwrite an existing
  `opencode.json`/`opencode.jsonc`.

`init` is idempotent. A second run reports that the install already exists and
does not duplicate files or blocks.

## `update`

```bash
agent-kit update [--dry-run]
```

Updates a file only when its current hash matches the manifest entry. Locally
modified files and preserved state are skipped and reported.

## `doctor`

```bash
agent-kit doctor [--json]
```

Checks:

- every manifest file exists;
- file hashes match, or the file is reported as modified;
- symlink targets match;
- instruction blocks are present;
- the router is within its 900-token cap;
- each skill has valid, portable frontmatter and is within budget;
- duplicate skill IDs across `.agents/skills` and `.claude/skills`;
- the permission profile exists and guards `.env`, external directories, broad
  shell access, and `ak-*` skills.

Exit code 3 means at least one error. Warnings do not fail the command.

## `uninstall`

```bash
agent-kit uninstall [--dry-run] [--force] [--purge-state]
```

- Removes a file only when its hash matches the manifest.
- Preserves modified files and reports them.
- Removes symlinks without following them.
- Preserves `.agent-kit/state` and `.agent-kit/memory` by default.
- `--purge-state` also removes state and memory.
- `--force` removes modified files and copied fallbacks.

## Exit codes

| Code | Meaning |
|---|---|
| 0 | Success, including a no-op |
| 1 | Unexpected error |
| 2 | Usage error |
| 3 | Validation failure (`doctor`) |

## Manifest

`.agent-kit/manifest.json`:

```json
{
  "schema": 1,
  "version": "0.0.0",
  "targets": ["opencode"],
  "createdAt": "2026-11-25T00:00:00.000Z",
  "updatedAt": "2026-11-25T00:00:00.000Z",
  "files": [
    {
      "path": ".agent-kit/router.md",
      "kind": "file",
      "source": "core/router.md",
      "hash": "sha256-hex",
      "preserve": false
    }
  ],
  "blocks": [
    { "path": "AGENTS.md", "id": "opencode", "created": false }
  ]
}
```

`kind` is `file`, `symlink`, or `copy`. Symlinks store `target` instead of a hash.
Copied fallbacks are preserved on uninstall unless `--force` is used.

## Safety

- Paths are resolved inside the project root; absolute paths and `..` escapes are
  refused.
- Uninstall never follows a symlink.
- Modified files are never deleted without `--force`.
- No telemetry and no runtime network calls.
