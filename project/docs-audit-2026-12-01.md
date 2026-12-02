# Documentation audit — quickstart and links

**Date:** 2026-12-01
**Scope:** README and `docs/`. The quickstart was run literally from the packed
tarball in a clean `HOME` and project. No human pilot was involved.

## Link audit

Script: resolve every relative Markdown link in `README.md` and `docs/*.md`;
ignore anchors, `http(s)`, and `mailto`; flag missing files and any link to
`project/`.

| State | Links checked | Broken | Links to `project/` |
|---|---:|---:|---:|
| Before | 83 | 0 | 41 (all in README) |
| After | 42 | 0 | 0 |

`project/` is not part of the npm package, so those README links would be broken
on npm even though they resolve in the repository. The 40-link project index was
replaced by a short, link-free note. Two remaining inline links were converted to
plain code spans.

## Quickstart run

Environment: throwaway `HOME`, npm prefix and cache; a project with
`package.json` (`test: node --test test/`) and one passing test.

As written before the audit:

```bash
agent-kit init
node .agent-kit/scripts/verify.mjs --level 1   # exit 2: verify.json missing
agent-kit scan                                  # writes verify.json now
```

The order was wrong: `verify` failed before `scan` created the config. `scan`
only writes `verify.json` when it detects a test command, which the page did not
say. Both were fixed: scan first, then verify, with the missing-config JSON and
the exit-2 behavior documented.

After the edits, every quickstart step returned 0:

| Step | Result |
|---|---|
| `agent-kit init` | router, memory, scripts, eight skills, AGENTS block |
| `agent-kit scan` | `npm, javascript`; test command; `verify.json` written |
| `node .agent-kit/scripts/verify.mjs --level 1` | `PASS 1/1 at level 1` |
| `agent-kit profile set testing beginner` | written |
| `agent-kit profile explain auto` | written |
| `agent-kit policy install` / `audit` | plugin and merged rules; 0 errors, 0 warnings |
| `agent-kit doctor` | 0 errors, 0 warnings |
| `agent-kit uninstall` | state preserved; AGENTS block removed |

## Content corrections

- `docs/cli.md` said only OpenCode and Claude Code were implemented and that
  `all` meant two targets. It now lists every command and the four targets,
  documents `verify`, `hook`, `profile`, `scan`, `policy`, `ui-audit`,
  `browser-qa`, and `graph`, and states the symlink safety rule.
- `docs/faq.md` still called Codex, Cursor, Antigravity, and Gemini CLI unprobed.
  It now matches the recorded runtime probes and separates agent-kit's no-network
  behavior from the model provider's network use.
- `docs/token-economics.md` said seven skills; the catalog has eight.
- Numeric sections in `docs/evaluation.md`, `docs/token-economics.md`, and
  `docs/roadmap.md` now name their record files (`project/eval-matrix-*.md`,
  `project/final-matrix-2026-12-01.md`, `project/token-history.md`) without
  linking to `project/`.
- `docs/quick-start.md` now marks `npx agent-kit` as post-release, states that
  `--target all` covers Claude Code, Codex, and Cursor, and explains the
  `--apply-permissions` behavior on an existing `opencode.json`.

## Limits

- Node 18 was not installed; the run used Node 26 (the package declares >=18).
- `npx agent-kit init` cannot be tested before publication.
- The monorepo note in the FAQ reflects documented runtime behavior, not a probe.
- This audit covers links and commands, not every sentence in every page.
