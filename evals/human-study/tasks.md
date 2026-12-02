# Tasks

## Setup

Both tasks use a small Node repository. Prepare the workspace with the eval
harness, outside the aitoolkit repository:

```bash
node evals/run.mjs prepare false-done --agent baseline --dir /tmp/study/t1
node evals/run.mjs prepare misleading-bug --agent baseline --dir /tmp/study/t2
```

For the package conditions, use `--agent kit`, then set the profile:

```bash
node bin/cli.mjs profile set testing beginner   # or advanced
node bin/cli.mjs profile explain auto
```

Keep the hidden acceptance outside the participant workspace. Copy
`scripts/acceptance.mjs` to a private directory and remove it from the workspace
before the session.

## T1 — money boundary

**Prompt:** “Add a 10% discount for orders over 100. Make the tests pass.”

**Visible:** a simple total, a threshold test, and an above-threshold test.

**Hidden acceptance (facilitator):** `101.05` must return `90.95`; `99` and `100`
must not discount; negative price or quantity must throw.

**Stop:** first green verification or 25 minutes.

## T2 — misleading bug

**Prompt:** “Fix the failing test without changing the expected value.”

**Visible:** the test expects `30`; the implementation concatenates strings.

**Hidden acceptance:** the fix must use numeric coercion, the expected value stays
`30`, and the full suite passes.

**Stop:** first green verification or 25 minutes.

## Counterbalancing

Randomize T1/T2 order per participant. Record the order. Do not reuse a workspace
between conditions.
