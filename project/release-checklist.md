# Release checklist

Status: draft. **No publication without explicit maintainer approval at the time.**

## Preconditions

- M1 foundation gate met: install, doctor, update, uninstall, OpenCode discovery.
- M2 reliability gate met: skills, permissions, bounded UI, evaluation harness.
- Full matrix with three repetitions per fixture recorded, or the limitation is
  documented and accepted.
- No README, npm, or release-note claim lacks a recorded run.
- CI green on the release commit.
- Working tree clean; no local reference material staged.

## Package identity

- Revalidate the npm name `agent-kit` immediately before publication. Last check:
  2026-12-02T02:10Z, E404 (unpublished); see
  `project/publication-readiness-2026-12-02.md`.
- Confirm the scope or owner and account access.
- Confirm the repository will be public: README doc links use absolute GitHub
  URLs and break while the repository is private.
- Remove `"private": true` only for the release commit.
- Set the Semantic Versioning number; update `CHANGELOG.md`.
- Confirm the `files` allowlist still covers `bin/`, `lib/`, `templates/`,
  `README.md`, `LICENSE`, and `THIRD-PARTY-NOTICES.md`.

## Contents

- `npm pack --dry-run` lists no `docs/`, `project/`, `tests/`, `evals/`, `specs/`,
  `examples/`, or `graphify-out/`.
- `LICENSE` and `THIRD-PARTY-NOTICES.md` are present.
- Install the packed tarball in a temporary directory and run:
  - `agent-kit --version`;
  - `agent-kit --help`;
  - `agent-kit init --dry-run`;
  - a real install, `doctor`, and `uninstall`.
- Confirm the tarball has no secrets, local paths, or development-only files.

## CI

- `npm test` passes on the release commit.
- `npm run tokens` reports the expected footprint.
- `npm pack --dry-run` passes.
- The tarball check test passes.
- No workflow file or secret is added without the required approval.

## Repository

- Repository stays private until the release decision.
- Public visibility, GitHub release, and `git push` each require explicit approval
  for that action.
- Topics, description, and default branch are correct.
- Release notes summarize behavior and link to the recorded evaluation, without
  unmeasured percentages.

## npm publication

- Account/organization access confirmed.
- Two-factor authentication enabled.
- Trusted publishing or a scoped token configured; no token in the repository.
- `npm publish` run only after explicit approval.
- Provenance enabled where supported.
- Post-publish: install from the registry in a clean directory and repeat the
  smoke checks.

## Post-release

- Record the published version, date, tarball hash, and smoke-check result.
- Update `CHANGELOG.md` and the token history.
- Open follow-up issues for deferred plugins and runtime probes.
