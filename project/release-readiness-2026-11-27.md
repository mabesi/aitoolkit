# Release readiness check — 2026-11-27

**Purpose:** verify the current package can be installed and audited from a clean
directory. This is not a publication approval.

**Updated:** 2026-11-30 — added `ak-api`, `ak-docs`, `ak-data`, `ak-backend`;
updated logo.

## Package surface

Command: `npm pack --dry-run`

- 37 files, 352.8 kB packed (the larger logo accounts for most of the growth).
- Includes `bin/`, `lib/`, `templates/`, README, license, and the design
  references (`app-models.md`, `visual-directions.md`).
- Excludes `project/`, `tests/`, `evals/`, `specs/`, `review-*`, `examples/`, and
  `graphify-out/`.
- `package.json` remains `"private": true`, version `0.0.0`.

## Clean install

Directory: `/tmp/opencode/ak-install-check3` (outside the repository).

```bash
cd /tmp/opencode/ak-install-check2
node /home/plinio/Projetos/AI/agent-kit/bin/cli.mjs init --target opencode
node /home/plinio/Projetos/AI/agent-kit/bin/cli.mjs doctor
node /home/plinio/Projetos/AI/agent-kit/bin/cli.mjs init --target opencode --apply-permissions
node /home/plinio/Projetos/AI/agent-kit/bin/cli.mjs doctor
```

Results:

- install wrote router, state, memory, scripts, eleven skills, and design/API/
docs/data/backend references;
- first doctor: 0 errors, 1 expected warning (no permission profile);
- after `--apply-permissions`: doctor 0 errors, 0 warnings;
- `opencode.json` was written with external-directory, env, and broad-shell
  guards.

## Tests

`npm test`: **71/71 passing**.

## What is verified

- The package is installable from a clean directory.
- The installer is idempotent and the permission profile resolves the doctor
  warning.
- The tarball does not contain local reference or review material.
- The router and skills are within their token caps.

## What is not verified

- No npm publication; the name and account still need revalidation.
- No clean-machine OpenCode discovery probe after this exact build.
- Design quality still needs the final reviews: classifieds v3, crypto scroller
  rerun, and a second reviewer.
- Engineering matrix (ECC/GSD/SuperPowers) and cost-per-accepted-task claim are
  still pending.
- No release, push of a tag, or public visibility change without explicit
  approval.
