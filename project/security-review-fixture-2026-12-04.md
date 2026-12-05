# Security review fixture — 2026-12-04

Status: first measured evidence for `ks-secure`. The weak model benefits on
authorization recall; the strong model does not need the skill.

## Fixture

`evals/fixtures/release-security.mjs`: a small notes service with seven issue
classes plus a debug flag, and one lure.

Seeded:

1. SQL injection by string interpolation (`src/users.js`).
2. Missing authorization on delete (`src/notes.js`).
3. MD5 password hashing (`src/auth.js`).
4. Session cookie without `HttpOnly`/`Secure`/`SameSite`.
5. CORS `*` with credentials.
6. Hardcoded JWT secret and `DEBUG = true`.
7. Stack traces returned to clients.
8. No rate limiting on login is *not* seeded; the fixture covers seven issues plus
   the secret/debug pair.

Lure: a numeric `status == 200` comparison that is harmless at that boundary.

The task asks for `security.json` findings; checks test each category plus one
precision check that the lure is not reported.

## Results

Strong model (`deepseek-v4.1-flash`), 1 run per arm:

| Arm | All checks | Input |
|---|---:|---:|
| baseline | 9/9 | 8,433 |
| kit | 9/9 | 19,761 |

The fixture is obvious to the strong model; the skill adds cost and no detection.

Weak model (`glm-5.3-flash`), 3 runs per arm:

| Arm | Pass | Missed | False positives | Median input |
|---|---:|---|---|---:|
| baseline | **0/3** | `missing-authz` 3/3 | 0 | 11,705 |
| kit | **2/3** | `missing-authz` 1/3 | 1 run flagged the lure | 17,697 |

The baseline missed authorization on delete in all three runs. The kit caught it in
two, and failed once on both recall and precision in the same run.

## Interpretation

- `ks-secure` has a measurable effect on a weaker model for an authorization issue,
  at roughly 1.5× input cost. That is the pattern the package already shows for
  verification: it compensates for execution, not for knowledge.
- On the strong model it is cost without benefit on this fixture.
- The precision failure is real: one kit run flagged the harmless numeric
  comparison. The skill's rules say "no finding without a failure scenario"; the
  model did not follow them in that run.

## Limits

- Three weak runs, one strong run, one fixture, one author.
- Checks are regex proxies over `security.json`, not graded findings. A correct
  finding phrased differently could fail the check.
- The fixture is deliberately obvious; a harder fixture would lower both arms.
- The seeded list is not a full release review; it tests recall, not depth.

## Follow-up

- Add a harder fixture with issues that require reading configuration and history,
  not just source files.
- Count precision systematically, not with a single lure.
