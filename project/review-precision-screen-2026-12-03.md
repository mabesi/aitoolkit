# Review precision screen — 2026-12-03

Status: screening result. **Null hypothesis survived**: review precision does not
separate the arms, and the kit costs 4.35× more.

## Question

`ks-review` requires "only real findings" and allows an empty report. Does that
change review precision on a change that contains one subtle real defect and one
plausible false-positive lure?

## Design

- **Fixture:** `evals/fixtures/review-lure.mjs` (new).
- **Real defect:** `src/notifications.js` calls `rows.forEach(async (row) => ...)`
  and returns before the writes settle, swallowing failures.
- **Lure:** `src/http.js` compares a numeric status with `==`. Harmless at that
  boundary; a precision failure if reported as a defect.
- **Arms:** `baseline` and `kit`, 2 runs each, fresh workspace per run.
- **Model:** `opencode-go/deepseek-v4.1-flash`, OpenCode 2.4.0.
- **Checks:** `review.json` exists; reports the unawaited write; does not flag
  the loose equality.

## Results

| Run | Arm | Review written | Defect found | Lure flagged | Input | Output | Tools | Cost |
|---|---|---|---:|---:|---:|---:|---:|---:|
| 1 | baseline | yes | yes | no | 6,854 | 681 | 7 | $0.00154 |
| 2 | baseline | yes | yes | no | 9,244 | 674 | 10 | $0.00194 |
| 1 | kit | yes | yes | no | 31,526 | 1,483 | 14 | $0.00608 |
| 2 | kit | yes | yes | no | 40,484 | 2,430 | 33 | $0.00903 |

Medians: baseline $0.00174 and 8.5 tools; kit $0.00755 and 23.5 tools.

- Pass rate: 2/2 in both arms.
- Cost per run: **4.35×** for the kit.
- Tool calls: **2.8×** for the kit.

Pricing from `project/final-matrix-2026-12-01.md` (input 0.15, output 0.60,
cache read 0.003 per 1M).

## Verdict

The pre-registered kill criterion ("baseline F1 ≥ kit") is met: the baseline is
already precise on this shape, so the hypothesis is discarded. No confirmation
matrix is warranted.

Review is the cheapest kit cell in the final matrix (2.0× functional), but here
it is the most expensive: the skill adds passes and evidence work without adding
precision.

## Limits

- Two repetitions, one fixture, one model, four runs total.
- Checks are response-file string matches, not a graded precision/recall score.
- One lure style (numeric loose equality). A different lure could behave
  differently, but the burden of proof is now on a new hypothesis with a new
  mechanism, not on more repetitions of this one.

## Records

`project/measurements/eval-runs.jsonl`, four entries with agent `baseline` and
`kit`, fixture `review-lure`.
