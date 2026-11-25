# agent-kit evaluation harness

Deterministic fixtures for comparing an agent with and without agent-kit.

## Safety

- `run` without `--execute` only prepares a workspace and prints the command.
- Execution is opt-in because it calls a model and costs tokens.
- Fixtures run in `evals/.work/` and are removed unless `--keep` is passed.

## Commands

```bash
node evals/run.mjs list
node evals/run.mjs prepare feature-discount --agent kit
node evals/run.mjs run feature-discount --agent baseline --model provider/model
node evals/run.mjs run feature-discount --agent kit --model provider/model --execute
node evals/run.mjs report
```

`--keep` preserves the workspace for inspection. `--dir` uses a specific
directory instead of `evals/.work/`.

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

`report` groups runs and prints pass rate and median tokens. It is a small
summary, not a statistical analysis.

## Limitations

- Deterministic checks cannot judge taste, architecture, or explanation quality.
- A single run proves nothing; use at least three runs per fixture and report
  spread, not one number.
- Cost per accepted task needs a controlled comparison with the same model,
  runtime, and task.
- No public claim is allowed from these records alone.
