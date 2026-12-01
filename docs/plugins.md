# Plugins

Status: **planned**. No plugin ships in the current package. The core install works
with every plugin absent.

## Why plugins

The core stays small. A capability that depends on an external tool or a heavy
runtime belongs in an optional plugin, installed only when the project needs it.

## Contract

Every plugin must declare:

- identifier and version;
- supported runtimes;
- external dependencies and required tools;
- permissions it needs;
- skills, hooks, or scripts it provides;
- installation and removal procedure;
- fallback behavior when the tool is unavailable.

## Planned plugins

### `graph-client`

Uses Graphify or another index as an auxiliary map. It must check content hashes
before trusting the index, fall back to `grep` and direct reads, and never treat
the graph as the source of truth.

### `ui-audit` / `browser-qa` (shipped)

`ui-audit` is a local Chrome/Chromium check for a static HTML file or served URL:
horizontal overflow at 320/375/1280, accessible names, form labels, image alt text,
`lang`, and title. `--console` captures console errors; `--contrast` checks text
contrast; `--screenshots` saves a PNG per width; `--flow` runs a small JSON flow
(`fill`, `click`, `expectText`, `expectUrl`, `wait`). `browser-qa <url>` is the
served-app alias with console errors and contrast enabled.

It does not cover hover, real keyboard traversal, file upload, multi-tab, or visual
diff. Contrast is skipped for image/gradient backgrounds.

### `deep-sec`

Integrates external scanners (for example SAST or dependency audit). It calls the
tool; it does not reimplement it. Findings are reported with `file:line` and
severity.

## Installation and removal

Planned commands:

```bash
agent-kit plugin add <name>
agent-kit plugin remove <name>
```

No plugin is downloaded or executed without explicit consent. Removal must leave
no orphaned trigger in the router.

## Failure behavior

A missing plugin degrades to the core flow and states what was skipped. It never
blocks installation, diagnosis, or uninstallation.

## Security

A plugin cannot silently expand permissions. Any external tool runs under the
runtime's permission model, and its findings are evidence to confirm, not an
automatic verdict.
