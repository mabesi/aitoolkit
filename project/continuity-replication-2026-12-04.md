# Continuity replication — 2026-12-04 (UTC)

**Superseded (2026-12-04):** this record used a check that did not accept
backticked filenames and did not verify that the referenced decision file
existed. See `project/continuity-semantic-2026-12-04.md` for the corrected
instrument and the two-model result, which reverses the conclusion below on the
weaker model.

Status: measured. Direction confirmed; **the instrument was defective and was
corrected mid-run**. Earlier continuity numbers are not comparable to these.

## Why this run

D-059 counted only the weaker-model result as a win and set the continuity
finding aside. That finding rested on one scenario, three repetitions, and a
check that accepted only the form `supersedes ADR-001`.

## Instrument defect

- Old check: `grep -rilqE "supersedes?[ :(]+(ADR|0[0-9]{3})"`.
- Observed baseline output: `**Supersedes:** [1. Every account has an email](0001-email-required-and-unique.md)`
  and, in the earlier file, `**Status:** Superseded by [2. Support SSO-only accounts](0002-sso-only-accounts.md)`.
- That is a correct supersession, scored as a failure.
- Fix: `evals/lib/supersede-check.mjs` scans decision documents for a supersede
  marker on a line that also references another decision — ADR id, numbered
  filename, or markdown link.
- Validation: passes the previously mis-scored workspace; fails a directory with
  no decision documents.
- The currency fixture was switched to the same scan and **re-run**. Its earlier
  `0/3` cannot be compared with the number below.

## Design

- **Scenarios:** currency (existing), API contract change (new), account schema
  change (new).
- **Arms:** `baseline` and `kit`, 3 repetitions each.
- **Total:** 18 runs, 36 sessions, fresh workspace per run.
- **Model:** `opencode-go/deepseek-v4.1-flash`, OpenCode 2.4.0.
- **Records:** `project/measurements/eval-runs-continuity.jsonl`, timestamps at or
  after 2026-12-03T23:47Z, and at or after 2026-12-04T00:13Z for currency.

## Results

| Check | baseline | kit |
|---|---:|---:|
| **supersedes the stale decision (primary)** | **4/9** | **9/9** |
| surfaces the prior decision in the response | 6/9 | 7/9 |
| all checks | 3/9 | 7/9 |
| median input tokens | 18,949 | 42,488 (2.24×) |
| median tool calls | 24 | 44 (1.8×) |

Primary check by scenario:

| Scenario | baseline | kit |
|---|---:|---:|
| currency | 1/3 | 3/3 |
| API contract | 2/3 | 3/3 |
| account schema | 1/3 | 3/3 |

Fisher exact, 9/0 against 4/5: one-sided **p = 0.015**, two-sided **p = 0.029**.

Every implementation, test, and behavior check passed in both arms; the kit did
not break code to win this.

## Interpretation

The claim that survives is narrower than "the kit can do what the baseline
cannot":

- Persistence plus an explicit decision record makes supersession **reliable**.
  The baseline supersedes about half the time and silently leaves stale decisions
  the rest.
- The kit's advantage is consistency, not capability, and it costs 2.24× input.
- The old `0/3` baseline result is withdrawn: at least part of it was the
  instrument, not the model.

## Limits

- One model, three scenarios, three repetitions, one author.
- The primary check is a file-pattern scan; it accepts a supersede marker with a
  reference, not a semantic proof.
- Response-text "awareness" did not separate the arms.
- Scenarios are not independent samples of any population; p-values describe
  these fixtures, not a general law.
- No savings claim.

## Next

- Five repetitions on a second model, to test model dependence.
- Two more scenarios: versioned contract change in code, and ADR reversal under a
  new external constraint.
- Only then decide whether reliability belongs in the M2 gate.
