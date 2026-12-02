# Publication readiness — 2026-12-02

**Scope:** the release commit was prepared locally. Nothing was published.

## Registry name

`agent-kit` returned 404 at **2026-12-02T02:10Z**, but the first publish
attempt at **04:10Z** was rejected:

```text
403 Package name too similar to existing package agentkit; try renaming your
package to '@mabesi/aitoolkit' and publishing with 'npm publish --access=public'
```

`agentkit` is an existing package. The package was renamed to `aitoolkit`; the
project display name is **AI Toolkit**.

`npm view aitoolkit version` at **2026-12-02T04:56Z**:

```text
npm error code E404
npm error 404 Not Found - GET https://registry.npmjs.org/aitoolkit
```

The exact name is free. Caveat: `ai-toolkit` was unpublished in 2023 and still
has a registry tombstone, so npm may apply the similarity rule at publish time.
Only the PUT will confirm. Revalidate immediately before publication.

## Account access

`npm whoami` returned **401 Unauthorized** initially. After login it returns
**`mabesi`** (verified 2026-12-02). Still required before release:

- two-factor authentication enabled on the account;
- trusted publishing for `mabesi/aitoolkit` (preferred) or a scoped token created
  outside the repository;
- ownership/scope of `aitoolkit` confirmed at publish time.

None of these can be verified from the repository.

## Package metadata

| Field | State |
|---|---|
| `name` | `aitoolkit` (display: AI Toolkit) |
| `version` | `0.1.0` (release commit) |
| `private` | removed in the release commit |
| `license` | MIT, `LICENSE` packed |
| `description` | present |
| `author` | added (`Plinio Mabesi`) |
| `bin` | `aitoolkit` → `bin/cli.mjs` |
| `engines` | Node >=22 |
| `files` | bin, lib, templates, README, LICENSE, notices, images |
| `repository`, `bugs`, `homepage` | present, GitHub URLs |
| `keywords` | agents, runtimes, tools |

## Tarball

`npm pack --dry-run`: **41 files, 228,957 bytes** (229.0 kB).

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

## Release diff (applied locally, not published)

1. ~~Set `"version": "0.1.0"`.~~
2. ~~Remove `"private": true` in the release commit.~~
3. ~~Add a `[0.1.0]` CHANGELOG entry dated at release.~~
4. Revalidate `npm view aitoolkit` immediately before publish.
5. Commit; tag `v0.1.0` after publish approval.
6. After explicit approval: `npm publish --access public`.
   Provenance is not available for a manual publish; it starts with the first
   trusted-publishing release (0.1.1).
7. Install from the registry in a clean directory and repeat
   `--version`, `--help`, `init --dry-run`, a real install, `doctor`, and
   `uninstall`.

Step 6 is the only irreversible external action and needs fresh approval at that
moment.

## Open items

- 2FA and trusted publishing are user actions. The package must exist before a
  trusted publisher can be configured, so 0.1.0 is published manually.
- Repository visibility must be decided before publication because README links
  point to GitHub.
- Node 22+ is required because browser QA uses the built-in WebSocket; the local
  run used Node 26 and CI uses Node 24.
- `npm publish --dry-run` is now available and was run before release.
