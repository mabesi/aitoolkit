# M1 final review

**Date:** 2026-12-01
**Scope:** close M1 and verify the package surface, install path, docs, tests, and
adaptive verification.

## Checks

| Check | Result |
|---|---|
| `npm test` | 104/104 passing |
| `npm pack --dry-run` | 39 files, 228.8 kB |
| Forbidden tarball paths | none |
| Old skill directories | none |
| Clean `init` + `scan` + `policy install` + `doctor` | 0 errors, 0 warnings |
| Clean-tree `verify` | level 0, 0/0 |
| One-line change `verify` | level 1, 1/1 |
| `src/auth/login.js` change `verify` | level 3, 1/1 |

## Docs

- `AGENTS.md`: M1 complete, M2 in progress, visibility private.
- `docs/roadmap.md`: M1 complete; M2 shipped/pending; M3 planned.
- `project/implementation-plan.md`: M1 status and current skill names.
- `project/release-readiness-2026-11-27.md`: 39 files, 228.8 kB, 104 tests.
- `docs/token-economics.md`: eight-skill row and auto-level note.

## Findings and fixes

1. **Auto-level counted kit installation files.** `.agent-kit`, `.agents`,
   `.opencode`, `.claude`, `AGENTS.md`, `CLAUDE.md`, and `opencode.json` are now
   ignored when deriving the level, so a freshly installed clean tree is level 0.
2. **Release readiness was stale.** Updated to the eight-skill package, 39 files,
   228.8 kB, 104 tests, and the current install commands.

## Pending

- Human pilot (protocol ready; one person doing both roles is dogfooding only).
- Provider pricing and cost per accepted task.
- Final three-repetition matrix on the shipped package.
- Browser-rendered validation for UI work.

## Verdict

M1 is complete: install, project profile, learner profile, eight micro-skills,
enforcement, adaptive verification, and tests work end to end. This is not a
publication approval and makes no outcome or savings claim.
