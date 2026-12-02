# Publication readiness — 2026-12-02

**Scope:** `kitskill@0.1.0` was published on 2026-12-02. Trusted publishing is
configured; the first OIDC release is pending.

## Published

- **`kitskill@0.1.0`**, dist-tag `latest`, 2026-12-02.
- Integrity: `sha512-qCfKNx260Nir4/o50P8XUpUKD5HuFN6NyPHC9P0q7frHlR4BaztMMKNg4odHkgOA8OsOls9ZEaNiYpV0xUWp8g==`.
- Registry install smoke: global install from npm, `kitskill --version` → `0.1.0`,
  `init --dry-run` lists the expected files.
- Trusted publisher: GitHub Actions, `publish.yml`, `mabesi/kitskill`, id
  `577b9b1b-8a68-4811-9177-4794f9310615`.
- Provenance: absent on 0.1.0 (manual publish); expected on 0.1.1 via OIDC.
- **`kitskill@0.1.1`** published via GitHub Actions OIDC on 2026-12-02; provenance
  `https://slsa.dev/provenance/v1` attached. Integrity
  `sha512-CU4OTUQGMSFTaZoPRCqCdUwWOWxmK6SSxt9tamnriQ/rFV4Y+RmJNChiONdvO3RAup+mFw7c8rdW9ZBuaC5tAw==`.
- The registry returned the 0.1.1 metadata first and the tarball after a few
  minutes; a retry succeeded. The trusted-publisher configuration is validated.

## Registry name

Three names were checked. The exact name being free was not enough:

1. **`agent-kit`** — exact 404, but the publish at **04:10Z** was rejected:
   `403 Package name too similar to existing package agentkit`.
2. **`aitoolkit`** — exact 404, but the publish was rejected as similar to
   `ai-toolkit`, which was unpublished in 2023 but still has a registry tombstone.
3. **`kitskill`** — exact 404 at **2026-12-02T05:52Z**, and `kit-skill` and
   `kitskills` are also 404. npm search returns no unscoped collision. Only the
   PUT confirms, but no normalized collision is known.

Final identity: package **`kitskill`**, display **Kit Skill**.

## Account access

`npm whoami` returned **401 Unauthorized** initially. After login it returns
**`mabesi`** (verified 2026-12-02). Still required before release:

- two-factor authentication enabled on the account;
- trusted publishing for `mabesi/kitskill` (preferred) or a scoped token created
  outside the repository;
- ownership/scope of `kitskill` confirmed at publish time.

None of these can be verified from the repository.

## Package metadata

| Field | State |
|---|---|
| `name` | `kitskill` (display: Kit Skill) |
| `version` | `0.1.0` (release commit) |
| `private` | removed in the release commit |
| `license` | MIT, `LICENSE` packed |
| `description` | present |
| `author` | added (`Plinio Mabesi`) |
| `bin` | `kitskill` → `bin/cli.mjs` |
| `engines` | Node >=22 |
| `files` | bin, lib, templates, README, LICENSE, notices, images |
| `repository`, `bugs`, `homepage` | present, GitHub URLs |
| `keywords` | agents, runtimes, tools |

## Tarball

`npm pack --dry-run`: **41 files, 230,860 bytes** (230.9 kB).

- Includes `bin/`, `lib/`, `templates/`, `README.md`, `LICENSE`,
  `THIRD-PARTY-NOTICES.md`, and images.
- Excludes `docs/`, `project/`, `tests/`, `evals/`, `specs/`, `examples/`,
  `graphify-out/`, and `competitors/`.
- No `/home/...` paths or credential patterns found by string scan.
- The installed bin works through the npm symlink (clean-room test, 2026-12-01).
- Packed Markdown links resolve inside the tarball; the only skipped link is the
  literal `...` placeholder in a documentation example.

**Links fixed for publication.** README relative links to `docs/`,
`CONTRIBUTING.md`, and `SECURITY.md` pointed at files that are not packed. They
now use absolute GitHub URLs. `THIRD-PARTY-NOTICES.md` no longer links to
`project/reference-sources.md`; it names the file as repository-only.

**Consequence:** the GitHub URLs only resolve when the repository is public. Do
not publish the npm package while the repository remains private.

## CI and local evidence

- `.github/workflows/ci.yml`: Node 24, `npm test`, `npm run tokens`,
  `npm pack --dry-run`; contents read-only, no publish step.
- Local: **128/128 tests**, quickstart end to end, clean-room tarball install.

## Release (published 0.1.0)

1. ~~Set `"version": "0.1.0"`.~~
2. ~~Remove `"private": true` in the release commit.~~
3. ~~Add a `[0.1.0]` CHANGELOG entry dated at release.~~
4. Revalidate `npm view kitskill` immediately before publish.
5. ~~Commit; tag `v0.1.0`.~~ (published)
6. ~~After explicit approval: `npm publish --access public`.~~ (0.1.0 published)
   Provenance is not available for a manual publish; it starts with the first
   trusted-publishing release (0.1.1).
7. ~~Install from the registry in a clean directory and repeat the smoke checks.~~

Step 6 is the only irreversible external action and needs fresh approval at that
moment.

## Open items

- 2FA and trusted publishing are user actions. The package must exist before a
  trusted publisher can be configured, so 0.1.0 is published manually.
- Repository is public since 2026-12-02; README links resolve and provenance is
  possible.
- Node 22+ is required because browser QA uses the built-in WebSocket; the local
  run used Node 26 and CI uses Node 24.
- `npm publish --dry-run` is now available and was run before release.
