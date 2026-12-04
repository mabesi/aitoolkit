# CLI reference

Status: verified for **OpenCode**, **Codex**, **Cursor**, and **Antigravity**.
**Gemini CLI** discovers the tree but its individual client is retired. **Claude
Code** has a shim but is unverified.

## Commands

| Command | Purpose |
|---|---|
| `init` | Install skills, router, memory templates, scripts, and the instruction block |
| `update` | Update installed files whose hash still matches the manifest |
| `doctor` | Audit the installation, skills, token budget, and permission profile |
| `uninstall` | Hash-aware removal of installed files and instruction blocks |
| `verify` | Run `.kitskill/verify.json`, write evidence, fail on a red check |
| `decision` | List, create, or audit decision records (`list`, `new`, `audit`) |
| `hook` | Install, remove, or inspect the pre-commit gate |
| `profile` | Show or edit the per-domain learner profile |
| `scan` | Detect stack and commands; write project profile and starter verify config |
| `policy` | Show, apply, audit, or remove OpenCode permission rules |
| `ui-audit` | Render local HTML or a served URL and run UI checks |
| `browser-qa` | Served-app alias with console, contrast, and keyboard enabled |
| `graph` | Query the optional local Graphify index |

Common flags: `--help`, `--version`, and `--json` where a command documents it.

## `init`

```bash
kitskill init [--target <opencode|claude|codex|cursor|all>] [--dry-run] [--apply-permissions]
```

- `--target` is repeatable and accepts a comma-separated list.
- Default target: `opencode`.
- `all` means `opencode` + `claude` + `codex` + `cursor`.
- `--dry-run` prints the plan and writes nothing.
- `--apply-permissions` writes the OpenCode least-privilege profile. It requires
  the `opencode` target; an existing `opencode.json`/`opencode.jsonc` is left
  untouched with a merge hint, and `policy install` merges it.

`init` is idempotent. A second run reports that the install already exists and
does not duplicate files or blocks.

## `update`

```bash
kitskill update [--dry-run]
```

Updates a file only when its current hash matches the manifest entry. Locally
modified files and preserved state are skipped and reported.

## `doctor`

```bash
kitskill doctor [--json]
```

Checks:

- every manifest file exists;
- file hashes match, or the file is reported as modified;
- symlink targets match;
- instruction blocks are present;
- the router is within its 900-token cap;
- each skill has valid, portable frontmatter and is within budget;
- duplicate skill IDs across `.agents/skills` and `.claude/skills`;
- decision records resolve: no dangling `ADR-NNN` reference and no duplicate id;
- accepted decision records without `Applies-to` are warned, because the freshness
  gate cannot check them;
- the permission profile exists and guards `.env`, external directories, broad
  shell access, and `ks-*` skills.

Exit code 3 means at least one error. Warnings do not fail the command.

## `uninstall`

```bash
kitskill uninstall [--dry-run] [--force] [--purge-state]
```

- Removes a file only when its hash matches the manifest.
- Preserves modified files and reports them.
- Removes symlinks without following them.
- Preserves `.kitskill/state` and `.kitskill/memory` by default.
- `--purge-state` also removes state and memory.
- `--force` removes modified files and copied fallbacks.

## `verify`

```bash
kitskill verify [--level <0|1|2|3|auto>] [--json]
```

Runs the checks in `.kitskill/verify.json`, writes
`.kitskill/verification.json` and `.kitskill/state/VERIFICATION.md`, appends one
line per run to `.kitskill/state/verify-history.jsonl`, and exits
1 when a check fails. A missing or invalid verify config exits 2; it never reports
green without checks. `auto` derives the level from the git diff.

At level 2 and above, `verify` also runs the decision audit described below. An
opt-in freshness rule (`"decisionGate": true`) additionally fails when the change
touches a path matching `api`, `apis`, `contract`, `schema`, `migrations`, or
`openapi` and the newest decision record is older than that file. It is off by
default because path matching cannot see semantic contracts: a change to
`src/invoices.js` does not match, while an unrelated edit under `api/` does.

## `decision`

```bash
kitskill decision list
kitskill decision new "<title>" [--supersedes ADR-NNN] [--applies-to "glob,glob"]
kitskill decision audit
```

`new` writes `.kitskill/memory/decisions/ADR-NNN-<slug>.md` and, with
`--supersedes`, marks the older record `Status: superseded by ADR-NNN`.
`--applies-to` records the path globs the decision governs. `audit` exits 1 when
a record or `STATE.md` cites a missing `ADR-NNN`, or when two records share an
id. It proves references resolve, not that a record is still true. When
`--applies-to` is omitted, `new` prints a note: the freshness gate will not check
that record.

With the default freshness gate, a change to a file matching an accepted record's
`applies-to` fails verification when that record was not touched in the same
change. Records without `applies-to` stay advisory. Set `"decisionGate": false`
in `verify.json` to disable the rule.

## `hook`

```bash
kitskill hook [install|remove|status] [--force]
```

`install` writes the pre-commit gate and backs up an existing hook; `status` exits
1 when no hook is installed.

## `profile`

```bash
kitskill profile show [--json]
kitskill profile set <domain> <auto|beginner|intermediate|advanced>
kitskill profile explain <auto|concise|brief|walkthrough>
kitskill profile language <code>
```

## `scan`

```bash
kitskill scan [--json]
```

Writes `.kitskill/project.json` and `PROJECT.md`. It writes a starter
`.kitskill/verify.json` only when it detects a test command, and never overwrites
an existing one.

## `policy`

```bash
kitskill policy [show|install|apply|audit|remove]
```

`install` copies the OpenCode plugin and merges the permission rules; `apply`
merges rules only; `remove` deletes the plugin but leaves merged rules in
`opencode.json`; `audit` exits 3 on errors, 1 when no project profile exists.

## `ui-audit` / `browser-qa`

```bash
kitskill ui-audit <file.html|url> [--widths 320,375,1280] [--console] [--contrast]
  [--keyboard] [--focus-style] [--flow file] [--screenshots dir] [--baseline dir]
  [--max-diff 0.01] [--json]
kitskill browser-qa <url> [same flags]
```

`browser-qa` enables `--console`, `--contrast`, and `--keyboard`. Flows accept
`fill`, `click`, `hover`, `upload` (`file` or `files`), `expectText`,
`expectUrl`, and `wait`.

Multitab steps work only against an `http(s)` target: `openTab` opens a new tab and
switches to it, `switchTab` selects by index (`0` is the original page), and
`closeTab` closes the active tab and returns to `0`. Extra tabs are closed when the
flow ends, including on failure.

## `graph`

```bash
kitskill graph status [--json] [--strict]
kitskill graph query <term> [--json] [--limit N]
kitskill graph explain <node> [--json]
```

Reads local `graphify-out/graph.json`; falls back to `rg`/`grep` when the graph is
missing or has no match.

## Exit codes

| Code | Meaning |
|---|---|
| 0 | Success, including a no-op |
| 1 | Failed checks (`verify`, `policy audit`) or unexpected error |
| 2 | Usage error or missing/invalid verify config |
| 3 | Validation failure (`doctor`, `policy audit`) |

## Manifest

`.kitskill/manifest.json`:

```json
{
  "schema": 1,
  "version": "0.0.0",
  "targets": ["opencode"],
  "createdAt": "2026-11-25T00:00:00.000Z",
  "updatedAt": "2026-11-25T00:00:00.000Z",
  "files": [
    {
      "path": ".kitskill/router.md",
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
  refused, and existing symlink components that leave the root abort the command.
- Uninstall never follows a symlink; it unlinks the link itself.
- Modified files are never deleted without `--force`.
- No telemetry and no runtime network calls.
