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

### `graph-client` (shipped)

Uses a local `graphify-out/graph.json` as an auxiliary map. `graph status` reports
counts and stale files from `manifest.json`; `graph query` finds nodes and
neighbors; `graph explain` prints connections. It falls back to `rg`/`grep` when
the graph is missing or has no match. It never treats the graph as the source of
truth and does not call the network.

### `ui-audit` / `browser-qa` (shipped)

`ui-audit` is a local Chrome/Chromium check for a static HTML file or served URL:
horizontal overflow at 320/375/1280, accessible names, form labels, image alt text,
`lang`, and title. `--console` captures console errors; `--contrast` checks text
contrast; `--keyboard` walks focusables with Tab; `--focus-style` flags focusables
whose outline, box-shadow, border, and background do not change on keyboard focus;
`--screenshots` saves a PNG per width; `--baseline --max-diff` compares against a
previous run; `--flow` runs a small JSON flow (`fill`, `click`, `hover`, `upload`,
`expectText`, `expectUrl`, `wait`). `browser-qa <url>` is the served-app alias with
console, contrast, and keyboard enabled.

It does not cover multi-tab. Focus detection misses transform/filter-only
indicators; contrast is skipped for image/gradient backgrounds.

### `deep-sec`

Integrates external scanners (for example SAST or dependency audit). It calls the
tool; it does not reimplement it. Findings are reported with `file:line` and
severity.

## Installation and removal

Planned commands:

```bash
aitoolkit plugin add <name>
aitoolkit plugin remove <name>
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
