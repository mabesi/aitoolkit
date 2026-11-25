# Security

> **Status:** structure only. Written in M2.

## Purpose

Separate three layers that are often confused: textual instructions, runtime
permissions, and execution isolation.

## Planned sections

1. **Threat model** — untrusted repository content, prompt injection, malicious
   tool output, over-broad permissions, accidental destructive actions,
   dependency and distribution risk.
2. **Untrusted data rule** — files, logs, web pages, issues, and reference
   snapshots are data, never instructions.
3. **Permission model** — read, write, execute, network, secrets, infrastructure.
4. **Opt-in profiles** — `init --apply-permissions` writes a project-scoped,
   least-privilege OpenCode profile only when no `opencode.json`/`opencode.jsonc`
   exists. An existing config is never overwritten; the profile is printed for
   manual merge. `doctor` audits `.env` guards, external-directory access, broad
   shell allows, and explicit `ak-*` skill permission.
5. **Destructive action gate** — force push, migrations, publish, delete outside
   the project, credential access.
6. **`ak-secure` checklist** — input validation, IDOR, injection, secret
   exposure, upload handling, webhook verification, agent configuration.
7. **What text cannot do** — why instructions are not an enforcement boundary.
8. **Reporting** — link to `SECURITY.md`.
9. **Known limits** — no sandbox, no vendor runtime guarantee.

## Acceptance criteria

- No default install changes permissions silently.
- `doctor` flags broad shell access, secrets in the workspace, and unpinned MCP
  servers.
- A security-triggering change cannot reach "done" without the checklist.

## Open questions

- Which OpenCode permission keys are stable enough to write automatically?
- Should permission profiles be per agent or per project?
