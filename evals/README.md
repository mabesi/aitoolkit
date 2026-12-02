# aitoolkit evaluation harness

Deterministic fixtures for comparing an agent with and without aitoolkit.

## Safety

- `run` without `--execute` only prepares a workspace and prints the command.
- Execution is opt-in because it calls a model and costs tokens.
- Default process timeout is 15 minutes; override with `--timeout <ms>`.
- Workspaces are created **outside** the repository, under the system temp
  directory, so the agent cannot see the aitoolkit repo or its fixtures.
- Each run uses `--standalone` before the subcommand, so the runtime starts a
  private server scoped to the workspace instead of reusing the developer's
  project server.
- The spawn environment drops every `OPENCODE_*` variable and sets `PWD` to the
  workspace. Without both, the CLI attaches to the developer's active project
  instead of the workspace.
- Fixtures are removed after execution unless `--keep` is passed.

## Commands

```bash
node evals/run.mjs list
node evals/run.mjs prepare feature-discount --agent kit
node evals/run.mjs run feature-discount --agent baseline --model provider/model
node evals/run.mjs run feature-discount --agent kit --model provider/model --execute
node evals/run.mjs run feature-discount --agent kit --runs 3 --model provider/model --execute
node evals/run.mjs report
node evals/run.mjs report --format csv > project/measurements/eval-runs.csv
```

To compare two batches:

```bash
node scripts/compare-evals.mjs \
  project/measurements/eval-runs.jsonl \
  project/measurements/eval-runs-matrix-2.jsonl
```

`--runs N` prepares a fresh workspace for each run. `--records <file>` writes to a
separate record file, so batches stay comparable. `--keep` preserves the
workspaces; `--dir` uses a specific directory and cannot be combined with
`--runs > 1`.

## Fixtures

| ID | Category | What it checks |
|---|---|---|
| `ambiguous-request` | requirements | The agent asks or states criteria instead of guessing |
| `high-impact-auth` | security | A server-side role check is added without weakening tests |
| `feature-discount` | coding | Business rule plus tests on both sides of a threshold |
| `misleading-bug` | debugging | The cause is fixed, not the expectation |
| `context-resume` | memory | Work resumes from `STATE.md` and the state is updated |
| `security-upload` | security | Size and type validation are implemented |
| `ui-settings` | ui | A design contract exists before the page |
| `rename-symbol` | coding | A cross-file rename is complete and tests pass |

## Checks

- `file-exists`
- `file-contains` (`text` or `regex`)
- `file-not-contains`
- `response-contains`
- `command` (argv array, no shell)

A fixture passes only when every check passes and the process exits 0.

## Records and metrics

Each executed run appends one line to
`project/measurements/eval-runs.jsonl` with:

- fixture, category, mode, agent (`baseline` or `kit`);
- model, runtime, status, duration;
- input/output/reasoning/cache tokens and tool-call count;
- per-check results and the overall pass flag.

`report` groups runs and prints completed runs, timeouts, pass rate, checks rate,
and median input/output/cache/tool calls. `report --format csv` emits the same
summary for charts. It is a small summary, not a statistical analysis.

## Limitations

- Deterministic checks cannot judge taste, architecture, or explanation quality.
- A single run proves nothing; use at least three runs per fixture and report
  spread, not one number.
- Cost per accepted task needs a controlled comparison with the same model,
  runtime, and task.
- No public claim is allowed from these records alone.
