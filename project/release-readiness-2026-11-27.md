# Release readiness check — 2026-11-27

**Purpose:** verify the current package can be installed and audited from a clean
directory. This is not a publication approval. Clean-room tarball and adversarial
installer evidence: `project/pilot-readiness-2026-12-01.md`.

**Updated:** 2026-12-01 — M1 final review; eight-skill catalog, learner profile,
project scan, policy plugin, adaptive verification.

## Package surface

Command: `npm pack --dry-run`

- 41 files, 230.9 kB packed.
- Includes `bin/`, `lib/`, `templates/`, README, license, and the design
  references (`app-models.md`, `visual-directions.md`).
- Excludes `project/`, `tests/`, `evals/`, `specs/`, `review-*`, `examples/`, and
  `graphify-out/`.
- `0.1.0` published manually; `0.1.1` published via OIDC with provenance.
- Trusted publishing validated on 2026-12-02.

## Clean install

Directory: `/tmp/opencode/m1-final2` (outside the repository).

```bash
cd /tmp/opencode/m1-final2
node /home/plinio/Projetos/AI/agent-kit/bin/cli.mjs init --target opencode
node /home/plinio/Projetos/AI/agent-kit/bin/cli.mjs scan
node /home/plinio/Projetos/AI/agent-kit/bin/cli.mjs policy install
node /home/plinio/Projetos/AI/agent-kit/bin/cli.mjs doctor
```

Results:

- install wrote router, profile, state, memory, scripts (including `ui-audit`),
  eight skills, and design/API/data/deliver references;
- `scan` wrote project.json, PROJECT.md, and a starter verify.json;
- `policy install` wrote the OpenCode plugin and merged permissions;
- `doctor`: 0 errors, 0 warnings;
- auto-level: clean tree 0, one-line change 1, `src/auth/login.js` 3.

## Tests

`npm test`: **128/128 passing**.

## What is verified

- The package is installable from a clean directory.
- The installer is idempotent and the permission profile resolves the doctor
  warning.
- The tarball does not contain local reference or review material.
- The router and skills are within their token caps.
- A deliberate regression that keeps visible tests green is caught by hidden acceptance.
- The quickstart runs end to end from the packed tarball; docs links and claims were audited.

## What is not verified

- No npm publication; the name and account still need revalidation.
- No clean-machine OpenCode discovery probe after this exact build.
- Design quality still needs the final reviews: classifieds v3, crypto scroller
  rerun, and a second reviewer.
- Engineering matrix (ECC/GSD/SuperPowers) and cost-per-accepted-task claim are
  still pending.
- No release, push of a tag, or public visibility change without explicit
  approval.
