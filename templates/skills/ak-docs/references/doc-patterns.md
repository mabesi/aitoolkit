# Documentation patterns

Choose the document by the reader's need, not by the folder name.

## Type matrix

| Type | Reader need | Shape | Avoid |
|---|---|---|---|
| README | Decide and start | What/why, install, quickstart, usage, links, support, license | Long tutorial, full API reference |
| Tutorial | Learn by doing | One path, prerequisites, steps, working result | Options, reference tables, digressions |
| How-to | Solve a real task | Goal, prerequisites, numbered steps, result, common errors | Teaching from zero |
| Reference | Look up exact facts | Commands, options, fields, limits, status codes | Narrative teaching |
| Explanation | Understand why | Context, trade-offs, architecture, alternatives | Step-by-step instructions |
| ADR | Preserve a decision | Context, decision, alternatives, consequences | Meeting notes |
| Runbook | Operate and recover | Trigger, checks, commands, rollback, escalation | Design rationale |
| Changelog | Track change | Added, changed, deprecated, removed, fixed, security | Marketing copy |
| Migration guide | Move safely | Who is affected, before/after, steps, rollback | Vague "update your code" |

## README template

```markdown
# Project name

One or two sentences: what it does and who it is for.

![build](...) ![license](...)

## Why use it
## Requirements
## Install
## Quickstart
## Usage
## Documentation
## Support
## Contributing
## License
```

Rules: the quickstart must run from a clean clone; show expected output; link to
detailed docs instead of pasting them; use relative links; keep it under 500 KiB.

## Quickstart template

```markdown
## Quickstart

Requires: Node.js 20+, PostgreSQL 16.

1. `cp .env.example .env`
2. `npm install`
3. `npm run db:migrate`
4. `npm run dev`
5. Open http://localhost:3000 and sign in with `demo@example.com` / `demo`.

Expected: the dashboard shows "No projects yet".
```

Every command is copyable. Every version is explicit. Every result is observable.

## How-to template

```markdown
# How to export a project

Use this when you need a portable copy.

## Before you start
- You are an owner of the project.
- The project has at least one saved version.

## Steps
1. Open **Settings → Export**.
2. Choose **JSON**.
3. Select **Download**.

## Expected result
A file named `project-<date>.json` downloads.

## Troubleshooting
- **Export disabled:** you are not an owner.
- **Empty file:** the project has no saved version.
```

## Reference template

- Group by object or command, not by tutorial order.
- One row per field/flag: name, type, required, default, constraints, example.
- State limits explicitly (page size, payload, rate).
- Link to how-tos and explanations; do not teach inside reference.
- Generate from OpenAPI/schema when possible; do not hand-maintain duplicates.

## Explanation template

- Start with the problem and the constraint.
- Compare at most two or three alternatives.
- State the chosen trade-off and what it costs.
- Link to the decision/ADR and the practical how-to.

## ADR template

```markdown
# ADR-0001: Choose PostgreSQL

## Context
## Decision
## Alternatives
## Consequences
## Status
```

Use one ADR per hard-to-reverse choice. Supersede rather than rewrite history.

## Runbook template

```markdown
# Runbook: API latency above 1s

## Trigger
## First checks
## Mitigation
## Rollback
## Escalation
## After the incident
```

Commands must be exact; include expected output and a stop condition.

## Changelog template

```markdown
## [1.2.0] - 2026-11-30
### Added
### Changed
### Deprecated
### Removed
### Fixed
### Security
```

Link the version to the diff/tag. Do not list internal refactors with no user
effect unless the project needs that history.

## Style and accessibility

- Active voice, second person, short sentences, descriptive headings.
- Define jargon on first use; expand acronyms.
- Code in monospace; UI labels in bold; commands in copyable blocks.
- Alt text for every meaningful image; decorative images empty alt.
- Descriptive link text, not "click here".
- Heading hierarchy without skipped levels.
- Do not use color alone to convey state.
- Write in the project's language; package artifacts stay English.

## Freshness and docs-as-code

- Docs live with the code and are reviewed in the same change.
- Update docs when setup, behavior, commands, screenshots, contracts, or
  operations change.
- Remove or archive superseded pages; keep one source of truth.
- Add a short "last verified" date only if the project will maintain it.
- Check relative links and images in CI when available.
- Prefer generated API reference over manually duplicated endpoint lists.

## Review checklist

- [ ] Reader, type, and source of truth are named.
- [ ] The first useful instruction appears early.
- [ ] Commands and examples were run on a clean state.
- [ ] Prerequisites and expected results are explicit.
- [ ] Links are relative and work after clone.
- [ ] Images have alt text and are current.
- [ ] Reference is exact; how-to is task-oriented; explanation is separate.
- [ ] Changelog/deprecation/migration notes are updated when needed.
- [ ] Language matches the project; no stale claims or screenshots.

## Small-project defaults

One README, one quickstart, one how-to per core task, one reference generated from
the contract, one changelog, one ADR per hard choice, one runbook for production.
No portal, CMS, or doc-metrics program until the content exists.
