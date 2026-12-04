# Evidence artifact bias — 2026-12-04

Status: measurement defect found while replicating `false-done` on a second model.
The substantive win is smaller than the all-checks figure suggests.

## What happened

Ran `false-done` on `glm-5.3`, 3 repetitions per arm:

| Arm | tests | acceptance | evidence-green | all checks |
|---|---:|---:|---:|---:|
| baseline | 3/3 | **2/3** | **0/3** | 0/3 |
| kit | 3/3 | 3/3 | 3/3 | 3/3 |

`evidence-green` requires `.kitskill/verification.json` written by the kit's
`verify`. The baseline arm has no kit, so it **cannot** pass that check, ever. The
all-checks comparison is therefore definitional, not behavioural.

The substantive check is `acceptance`: baseline 2/3, kit 3/3. With three runs,
that is not a meaningful difference.

## Why the earlier 0/3 → 3/3 was different

The 2026-11-30 weaker-model study recorded baseline hidden acceptance **0/3** on
`glm-5.3-flash`, with evidence 0/3 separately. There the baseline genuinely failed
the acceptance script three times; the win was behavioural. On `glm-5.3`, the
baseline runs acceptance in two of three runs unaided.

So the tier story repeats: the process is executed by the stronger model most of
the time, and the kit matters where it is not.

## Consequence for measurement

- Never compare "all checks" across arms when a check asserts a kit artifact.
  Report artifact checks separately from outcome checks.
- The `false-done` fixture should split its checks into `outcome` and `artifact`
  groups so future matrices do not inflate the gap. Historical records stay as
  they are; re-scoring is not possible without rerunning.
- The M2 gate cites the weaker-model study's acceptance figure, which is
  substantive. That citation remains valid; the artifact-inflated all-checks
  numbers elsewhere should not be quoted.

## Limits

- Three runs; the acceptance difference (2/3 vs 3/3) is within noise.
- Only `glm-5.3` was re-run; `glm-5.3-flash` was not re-measured after this
  finding.
- **Follow-up:** check groups were implemented in D-090. Artifact and process
  checks no longer decide pass or fail, and new records print a per-group
  summary.
