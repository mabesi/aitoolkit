# Token history

Purpose: track the agent-facing token footprint of agent-kit over commits, so
trends can be charted and regressions are visible. This is a **measurement
record**, not a billing metric and not evidence of savings by itself.

## Datasets

| File | Kind | Contents |
|---|---|---|
| `project/measurements/package-tokens.jsonl` | Deterministic | One record per meaningful change of the shipped templates |
| `project/measurements/agent-runs.jsonl` | Observed | Real runtime sessions, with model and runtime metadata |

The package series answers "did the surface grow?". The agent series answers
"what did a session cost?". They are not interchangeable.

## Method

- `estimateTokens(text) = ceil(UTF-8 characters / 3.8)`.
- Measured: router, skill metadata (`id + name + description`), skill bodies,
  memory templates, and `references/` material.
- `alwaysOnTokens = routerTokens + skillMetaTokens`.
- Lazy material (`references/`) is counted separately and never folded into the
  always-on number.
- This is an estimate, not a tokenizer. Compare records produced by the same
  method only.

## Commands

```bash
npm run tokens                 # print the current JSON record
npm run tokens:append          # append to the history if something changed
node scripts/measure-tokens.mjs --format csv --out project/measurements/package-tokens.csv
```

`--if-changed` compares commit, dirty state, and summary; it prevents
duplicate records for the same state.

## Record fields

| Field | Meaning |
|---|---|
| `timestamp` | ISO-8601 UTC |
| `commit`, `branch`, `dirty` | Repository state at measurement time |
| `version` | Package version |
| `method` | Estimator description |
| `summary.skills` | Shipped skill count |
| `summary.routerTokens` | Always-on router |
| `summary.skillMetaTokens` | Name + description listing for every skill |
| `summary.alwaysOnTokens` | Router + skill metadata |
| `summary.skillBodyTokens` | Sum of skill bodies, loaded on demand |
| `summary.memoryTokens` | State and memory templates |
| `summary.referenceTokens` | Lazy reference material |
| `summary.maxSkillTokens` | Largest skill |
| `summary.overSoftLimit`, `overHardLimit` | Counts above 1,500 / 2,500 |
| `skills[]` | Per-skill tokens, metadata, references, scripts |

## Chart recipes

- **Always-on trend:** line chart of `alwaysOnTokens`, split into
  `routerTokens` and `skillMetaTokens`.
- **Skill growth:** bar chart of `skills[].tokens` for the latest record, and a
  multi-series line over time.
- **Lazy loading:** stacked area of `skillBodyTokens` vs `referenceTokens`.
- **Budget compliance:** line of `overSoftLimit` and `overHardLimit`, which should
  stay at zero.
- CSV export carries the top-level summary columns for simple line charts.

## Policy

- A single record is not proof of savings.
- Never publish a percentage without a controlled run: same task, same model,
  same runtime, repeated, with cost per accepted task.
- Record the commit and the dirty state; a measurement from a dirty tree is a
  draft, not a baseline.
- Do not compare records produced by different estimators.
