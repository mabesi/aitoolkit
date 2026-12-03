# skillrunner 0.1.0 — release record — 2026-12-03

Status: published. Evidence for the release checklist.

## Package

| Field | Value |
|---|---|
| Name | `skillrunner` |
| Version | `0.1.0` |
| Published (registry time) | 2026-12-03T22:02:25.943Z |
| dist-tags | `latest: 0.1.0` |
| Tarball | https://registry.npmjs.org/skillrunner/-/skillrunner-0.1.0.tgz |
| shasum | `c67da70f21d76f9166871a2997f4e254138bba14` |
| integrity | `sha512-6i9aoI2ZWj/SxJdKMgohNt91NTGYkShcBQ3hUMKqd+WqYfa9+DtQG61EDLXY9DlgXiLd7j+UE9MHIRS1q7b/Ng==` |
| Files | 3 — `LICENSE`, `README.md`, `package.json` |
| Size | 1.7 kB packed, 2.9 kB unpacked |
| Deprecation | `Use kitskill: npx kitskill init` |
| Maintainer | `mabesi` |

## Publish path

Same as `skilltool`: `npm publish --access public` with an OTP from
`packages/skillrunner/`. The registry answered `202 Accepted`; the version
appeared at 22:02:25, about two minutes after the upload, replacing the
`0.0.0-stage` placeholder used during processing.

## Trusted publisher

Created with `npm trust github skillrunner --file publish-skillrunner.yml
--repo mabesi/kitskill --allow-publish`.

```
type: github
id: 7c0d97b1-8195-4127-8868-70fc72d44048
file: publish-skillrunner.yml
repository: mabesi/kitskill
permissions: publish, stage publish
```

## Smoke checks

- Fresh-cache install in an empty directory: resolved `0.1.0` and placed
  `LICENSE`, `package.json`, `README.md`.
- Deprecation required a short propagation window; `npm view` was empty
  immediately after the write and the registry showed the message about 20
  seconds later.
- Registry `shasum` matches the locally packed tarball.

## Known limitations

- `0.0.0-stage` remains a published version on the packument.
- `publish-skillrunner.yml` has never executed in CI.
- `npm trust list` requires an OTP, so the trust settings are recorded from the
  creation output.

## Commands

```bash
cd packages/skillrunner
npm publish --access public --otp=<otp>
npm deprecate skillrunner@0.1.0 "Use kitskill: npx kitskill init" --otp=<otp>
npm trust github skillrunner --file publish-skillrunner.yml \
  --repo mabesi/kitskill --allow-publish --otp=<otp> -y
```

OTP values are not recorded.
