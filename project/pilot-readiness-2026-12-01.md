# Pilot readiness — clean install, dry run, installer audit

**Date:** 2026-12-01
**Scope:** pre-pilot hardening. No human session was run; the dry run used synthetic
records.

## 1. Clean-room install from the packed tarball

Tarball: `agent-kit-0.0.0.tgz`, 41 files, 238,968 bytes.

Environment: throwaway `HOME`, npm prefix, cache, config, and project under
`/tmp/opencode/`, so no global skills or user config were visible.

Commands and results:

| Step | Result |
|---|---|
| `npm install -g --prefix … agent-kit-0.0.0.tgz` | 1 package, no dependencies |
| `agent-kit --version` | `0.0.0` |
| `agent-kit init --target all` | opencode, claude, codex, cursor; shim and AGENTS blocks |
| `agent-kit doctor` | 0 errors, 1 warning (`--apply-permissions` opt-in) |
| `agent-kit scan` | `npm, unknown`; profile written |
| `agent-kit profile show` | defaults intact |
| `agent-kit update` | 0 updated, preserved state listed |
| second `init` | reports already installed |
| modify router, `update` | router preserved as modified |
| `uninstall` | 27 items removed; modified router preserved; blocks removed |
| installed tree | no `specs/`, `examples/`, or `graphify-out/` |

**Defect found and fixed.** The npm `bin` is a symlink. The entry guard compared
`path.resolve(argv[1])` with `fileURLToPath(import.meta.url)`, so through the
symlink the paths differed and `main()` never ran: every command exited 0 with no
output. Fixed by comparing `realpathSync` of both paths. Regression test:
`tests/package.test.mjs`, "the CLI runs when invoked through a symlink".

## 2. Pilot packet dry run

Prepared two sessions with `prepare-session.mjs`:

- `P01 / beginner / guided / T1`;
- `P02 / experienced / concise / T2`.

Checked:

- `session.json` and `SESSION.md` contain the prompt, hidden command, and profile;
- profile sets `testing=beginner`, `implementation=intermediate`, `explain=auto`;
- `policy install` writes the OpenCode plugin;
- kit T1 gets `verify.json`; minimal T1 removes `.agent-kit`.

Hidden checks:

- T1 unsolved fails with `120 !== 108`; a copy implementing the discount and
  negative-value guard returns `acceptance ok`;
- T2 unsolved fails on `strictEqual`, as intended.

Analyzer: six synthetic JSONL records produced the hand-computed table.

| Group | n | Accepted | Median time | Quiz | Explanation | Interventions |
|---|---:|---:|---:|---:|---:|---:|
| beginner/guided | 2 | 2 | 1000 | 2.50 | 2.50 | 0.50 |
| beginner/minimal | 2 | 1 | 1350 | 1.00 | 0.00 | 2.50 |
| experienced/concise | 2 | 2 | 750 | 3.00 | 2.00 | 0.00 |

**Finding fixed.** The runbook, facilitator script, tasks, and score sheet said
"first green `verify`". The minimal arm has no `.agent-kit`, so that stop
condition was ambiguous. They now say "first green verification", with the
kit-arm command (`node .agent-kit/scripts/verify.mjs`) and the minimal-arm test
command.

## 3. Installer adversarial audit

Cases run against a normal install:

| Case | Before | After |
|---|---|---|
| `.agent-kit` symlink to an outside directory | 11 files written outside, exit 0 | exit 1, 0 outside files |
| `.agents` symlink to an outside directory | 14 skill files written outside, exit 0 | exit 1, 0 outside files |
| `AGENTS.md` symlink to an outside file | block written into the outside file, exit 0 | exit 1, outside file unchanged |
| manifest path `../escape.txt` | exit 0, outside file kept | exit 1, explicit "path escapes" error, file kept |
| pre-existing `AGENTS.md` | user content kept, one block | unchanged |
| path with spaces and Unicode | init and doctor pass | unchanged |
| nested project (init from a subdirectory) | installs in the subdirectory only | unchanged |

Fix: `assertRealInside` walks every existing component, resolves symlinks, and
refuses any target whose parent chain leaves the project root. `init` preflights
all planned files, links, and blocks; `update` and `uninstall` preflight manifest
paths. Uninstall passes `followLast: false` for entries it unlinks, because
removing a symlink itself does not follow it.

A symlinked `.agent-kit/backups` directory used by `update` is refused too. Three
regression tests in `tests/installer.test.mjs`; 124 tests pass.

## Limits

- No human session; the dry run validates the packet, not learning.
- The clean-room install used the local tarball, not npm.
- `doctor` warns on a default install about the opt-in permission profile. This is
  expected, not an error.
- The symlink check is not a sandbox against a concurrent attacker; it prevents
  repository-supplied or accidental escapes.
