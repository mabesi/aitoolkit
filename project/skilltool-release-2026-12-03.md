# skilltool 0.1.0 — release record — 2026-12-03

Status: published. Evidence for the release checklist.

## Package

| Field | Value |
|---|---|
| Name | `skilltool` |
| Version | `0.1.0` |
| Published (registry time) | 2026-12-03T21:37:48.339Z |
| dist-tags | `latest: 0.1.0` |
| Tarball | https://registry.npmjs.org/skilltool/-/skilltool-0.1.0.tgz |
| shasum | `35430a0a930f655cabb526ff2ff20090281b62db` |
| integrity | `sha512-5Jcz+aBQb3AhMWXuhTUnOP7HkNYzVyUlGmkT03blxIi4eUn0xBFWUM/Xgr5Qpehsu9f909Hh1AHYY1QbmaR2Qw==` |
| Files | 3 — `LICENSE`, `README.md`, `package.json` |
| Size | 1.7 kB packed, 2.9 kB unpacked |
| Deprecation | `Use kitskill: npx kitskill init` |
| Maintainer | `mabesi` |

## Publish path

`npm publish --access public` from `packages/skilltool/` with an OTP. The registry
answered `202 Accepted`, not `201`, because the first publish of a new name is
processed asynchronously. During processing the packument exposed a placeholder
version `0.0.0-stage` ("Temporary package placeholder for staged publishing").
The real version appeared at 21:37:48, about two minutes after the upload.

## Trusted publisher

Created with `npm trust github skilltool --file publish-skilltool.yml
--repo mabesi/kitskill --allow-publish`.

```
type: github
id: 004509ad-580a-4706-84dc-f73176a036b1
file: publish-skilltool.yml
repository: mabesi/kitskill
permissions: publish, stage publish
```

## Smoke checks

- Fresh-cache install in an empty directory (`npm i skilltool --cache <empty>`):
  resolved `0.1.0` and placed `LICENSE`, `package.json`, `README.md`.
- `npm view skilltool@0.1.0 deprecated` returns the redirect message.
- `npm view skilltool dist-tags` reports `latest: 0.1.0`.

## Known limitations

- Immediately after publishing, a warm npm metadata cache still resolved
  `0.0.0-stage`; a fresh cache resolved `0.1.0`. The placeholder remains a
  published version on the packument.
- The CI workflow `publish-skilltool.yml` has never executed. It requires a new
  version and a `skilltool-v*` tag; the guard behavior was verified locally only.
- `npm trust list skilltool` requires an OTP, so the trust configuration is
  recorded from the creation output, not re-read from the registry.
- The README status line still reads "planned deprecation target" in both the
  repository and the published tarball. Deprecation is registry metadata, so the
  warning is already active; fixing the wording needs a `0.1.1` publish.

## Commands

```bash
cd packages/skilltool
npm publish --access public --otp=<otp>
npm deprecate skilltool@0.1.0 "Use kitskill: npx kitskill init" --otp=<otp>
npm trust github skilltool --file publish-skilltool.yml \
  --repo mabesi/kitskill --allow-publish --otp=<otp> -y
```

OTP values are not recorded.
