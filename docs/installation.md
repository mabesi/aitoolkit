# Installation

## Requirements

- Node.js 22 or newer.
- Git is recommended for the review packet and merge-base diffs.
- No external runtime dependencies.

## Install

The npm package has not been published yet. After the first release:

```bash
npx aitoolkit init
```

From a checkout, use the CLI directly:

```bash
node bin/cli.mjs init
```

## Targets

```bash
aitoolkit init --target opencode
aitoolkit init --target claude
aitoolkit init --target codex
aitoolkit init --target cursor
aitoolkit init --target all
```

`opencode` is the default. `all` installs the canonical tree, the Claude Code
shim, and AGENTS.md instructions for OpenCode, Codex, and Cursor. Codex 0.172.0
and Cursor Agent 2026.12.01 are discovery-verified; Cursor requires a login even
for read-only runs. Antigravity reads the canonical tree with no extra target.

## What is created

```text
project/
├── .aitoolkit/
│   ├── router.md
│   ├── scripts/
│   │   ├── shrink-output.mjs
│   │   └── review-packet.mjs
│   ├── state/STATE.md
│   ├── memory/PROJECT.md
│   ├── memory/decisions/ADR.template.md
│   └── manifest.json
├── .agents/skills/
│   ├── atk-plan/SKILL.md
│   ├── atk-build/SKILL.md
│   ├── atk-review/SKILL.md
│   ├── atk-secure/SKILL.md
│   ├── atk-review/SKILL.md
│   ├── atk-secure/SKILL.md
│   └── atk-design/SKILL.md
│       └── references/design-contract.md
└── .claude/skills/atk-*        # only with the claude target (symlinks)
```

A delimited block is inserted into `AGENTS.md` for OpenCode and into `CLAUDE.md`
for Claude Code. Existing content is preserved; the block is idempotent.

## Preserve existing files

`init` never overwrites an existing file. If a file already exists, it is skipped
and reported. Use `update` for managed updates.

## Dry run

```bash
aitoolkit init --dry-run
```

Prints every planned file and symlink without writing.

## Permissions

OpenCode only, opt-in:

```bash
aitoolkit init --target opencode --apply-permissions
```

Writes `opencode.json` with a least-privilege profile. If a config already
exists, the command refuses to overwrite it and reports the conflict.

## Update

```bash
aitoolkit update
```

Only files whose hash still matches the manifest are updated. Modified files and
state are preserved.

## Diagnose

```bash
aitoolkit doctor
aitoolkit doctor --json
```

## Uninstall

```bash
aitoolkit uninstall
aitoolkit uninstall --dry-run
aitoolkit uninstall --purge-state --force
```

Default behavior preserves modified files and state.

## Windows

The Claude Code shim uses a directory symlink. If symlink creation is not
permitted, the installer copies the directory instead and records it as a copied
fallback, which is preserved on uninstall unless `--force` is used.

## Troubleshooting

- **Skill not listed:** check that the file is `.agents/skills/<id>/SKILL.md` and
  that the directory name matches the frontmatter `name`.
- **Wrong skill version:** a higher-precedence source may define the same ID.
  Run `aitoolkit doctor` and check for duplicate IDs.
- **Instruction block missing:** run `aitoolkit doctor`; re-run `init` only after
  confirming no manifest exists.
- **Permission prompt on every shell command:** the opt-in profile asks for shell
  commands by default. Add narrow allow rules for the commands you trust.
