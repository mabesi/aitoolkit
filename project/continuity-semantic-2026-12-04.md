# Continuity, semantic check, two models — 2026-12-04 (UTC)

Status: measured. **This record supersedes
`project/continuity-replication-2026-12-04.md`.** The earlier `9/9 vs 4/9`
finding does not survive a format-independent check.

## What changed

Three successive instrument defects were found, each producing a false negative
for one arm:

1. The check accepted only `supersedes ADR-001`; a markdown-link supersession
   failed.
2. The scan covered only `docs/`, `.kitskill/`, `decisions/`, and `adr/`; the kit
   writing to `memory/decisions/` failed.
3. Backticked filenames failed, and a claim that pointed at a decision file which
   was never written was accepted.

The final check (`evals/lib/supersede-check.mjs`) is semantic about the artifact:
a supersede marker counts only when it references a decision document that
exists, matched by filename or by `ADR-001`/`0001` id. It was validated against
four cases: real supersession (pass), markdown link (pass), claim about a missing
record (fail), no marker (fail).

Every earlier continuity number is withdrawn, including the `0/3` from 2026-11-30
and the `4/9` from the first replication.

## Design

- **Models:** `deepseek-v4.1-flash` (strong) and `glm-5.3-flash` (weak).
- **Scenarios:** currency, API contract change, account schema change.
- **Arms:** `baseline` and `kit`, 3 repetitions each, fresh workspace per run.
- **Total:** 36 matrix runs, 72 sessions. One diagnostic run is excluded.
- **Cutoff:** records at or after 2026-12-04T01:47:16Z.

## Results

| Model | Arm | All checks | Supersedes |
|---|---|---:|---:|
| deepseek | baseline | 5/9 | 6/9 |
| deepseek | kit | **9/9** | **9/9** |
| glm | baseline | 6/9 | **8/9** |
| glm | kit | 3/9 | **3/9** |

Per scenario, supersede only:

| Scenario | deepseek baseline | deepseek kit | glm baseline | glm kit |
|---|---:|---:|---:|---:|
| currency | 1/3 | 3/3 | 3/3 | 0/3 |
| API contract | 3/3 | 3/3 | 2/3 | 2/3 |
| account schema | 2/3 | 3/3 | 3/3 | 1/3 |

Fisher exact, supersede:

- deepseek: 9/0 against 6/3, one-sided **p = 0.103**.
- glm: 3/6 against 8/1, one-sided **p = 0.024** — the kit is **worse**.

Cost, median total input:

- deepseek: 17,852 baseline, 48,036 kit (**2.7×**).
- glm: 22,160 baseline, 24,877 kit (1.1×).

## The mechanism behind the glm result

In the currency scenario the kit failed 3/3 on glm. Inspection of a kept
workspace: the kit wrote **no decision document at all** in session 1, then in
session 2 claimed to supersede a record that did not exist. The installed skills,
memory templates, and router were present; the weaker model did not execute the
recording step.

The strong model does execute it, and then the kit's consistency is visible. So
the kit's continuity benefit depends on the model following the process — the
opposite of the assumption that a gate helps weaker models. The only measured
weaker-model win remains `false-done` (hidden acceptance), not memory.

## Interpretation

- No defensible continuity advantage across models. Directionally positive on the
  strong model, not significant; significantly negative on the weak model.
- The kit's memory layer is advisory. A weaker model can skip it and then narrate
  compliance, which is worse than having no layer, because the artifact looks
  authoritative in the response but does not exist on disk.
- This is an argument for **enforcement over instruction**: scaffold the decision
  file with a script or hook, and fail the session if the record is missing,
  instead of asking the model to remember.

## Limits

- One model per tier, three synthetic scenarios, three repetitions, one author.
- The check verifies a marker plus an existing artifact; it does not judge whether
  the superseding decision is correct.
- The diagnostic inspection covers one kept glm workspace, not all failures.
- p-values describe these fixtures.

## Follow-up

1. Product: make the decision record mechanical (script scaffolds the ADR; verify
   fails when the referenced file is absent).
2. Re-run the same matrix after that change; the prediction is that glm kit rises
   above 8/9.
3. Do not use continuity as a gate metric before step 2.
