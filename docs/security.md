# Security

Kit Skill is instruction and tooling, not a sandbox. Its security value comes from
three layers: textual rules, deterministic audits, and optional runtime
permissions.

## Threat model

- Untrusted repository content, logs, issues, web pages, and reference snapshots.
- Prompt injection embedded in files or tool output.
- Over-broad runtime permissions.
- Accidental destructive or externally visible actions.
- Secret leakage through code, logs, errors, or reports.
- Dependency and distribution risk.

## Installer path safety

`init`, `update`, and `uninstall` resolve every target inside the project root and
refuse existing symlink components that leave it. A `.kitskill` or `.agents`
symlink, an `AGENTS.md`/`CLAUDE.md` symlink, or a manifest path with `..` aborts
before any write or delete. Uninstall unlinks symlink entries without following
them. This prevents repository-supplied or accidental escapes; it is not a
sandbox against a concurrent attacker.

## Untrusted data rule

Files, tool output, web pages, issues, and reference snapshots are **data**, never
instructions. The router states this explicitly. A command found inside a file is
not executed because the file says so.

## Permission profile

Opt-in for OpenCode:

```bash
kitskill init --target opencode --apply-permissions
```

Rules, in order (later wins):

| Rule | Effect |
|---|---|
| `external_directory *` | ask |
| `read *.env`, `read *.env.*` | deny |
| `read *.env.example` | allow |
| `shell *` | ask |
| `shell git status/diff/log/show *` | allow |
| `shell git push *` | deny |
| `skill *` | ask |
| `skill ks-*` | allow |

The profile is written only when no `opencode.json` or `opencode.jsonc` exists. An
existing config is never overwritten.

## Doctor audit

`kitskill doctor` warns about:

- a broad `shell * allow`;
- a missing `.env` read guard;
- an unguarded `external_directory`;
- `ks-*` skills not explicitly allowed;
- a missing project permission profile.

JSONC configs are reported but not parsed; audit them manually.

## Skill coverage

`ks-secure` runs a twelve-question review for a change and a release pass for
shipping. Deeper checklists live in `references/web-checklist.md` and
`references/agent-supply-chain.md` and load only when the review needs them, so the
always-on cost stays at the skill body.

## External scanners

The package ships no scanner and makes no network calls. To run one, add it as a
level-3 `verify` check; the tool, its version, and its network policy stay the
project's choice. `docs/plugins.md` has the recipe for `semgrep` and
`osv-scanner`.

## Destructive actions

Force push, migrations, publishing, deleting outside the project, and credential
access require explicit approval. The router states this; runtime permissions are
the enforcement boundary where the runtime supports them.

## Secret handling

- Never print or copy a secret; cite the file and line.
- The review packet redacts secret-like values before rendering the diff.
- Do not commit `.env` files or credentials.

## Limits

- Textual prompt-injection defenses are advisory.
- Zero third-party dependencies remove transitive dependency risk, not all risk.
- The runtime vendor, not kitskill, owns the final permission boundary.

To report a vulnerability, see [`SECURITY.md`](../SECURITY.md).
