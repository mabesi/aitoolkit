---
name: ak-debug
description: "Investigate a failure to its root cause before changing code. Use for bugs, failing or flaky tests, regressions, and 'works locally' reports."
license: MIT
---

# ak-debug

Find and prove the cause before writing a fix.

## When to use

- A bug report, failing test, flaky test, or regression.
- A symptom whose cause is not established.
- Performance or state corruption with an unclear origin.

Do not use for a typo or a change with a known cause and no uncertainty.

## Procedure

1. **Reproduce.** Record the exact command, input, environment, and observed
   result. If you cannot reproduce, say so and gather more evidence.
2. **Preserve evidence.** Keep the failing output and the relevant log. Do not
   truncate the part that proves the failure.
3. **Form hypotheses.** List plausible causes and rank them by evidence, not by
   convenience.
4. **Investigate one at a time.** Add temporary instrumentation if needed; remove
   it before finishing.
5. **Prove the root cause.** Show the mechanism: why this input produces this
   result. Correlation is not causation.
6. **Fix the cause**, not the symptom.
7. **Add a regression test** that fails without the fix.
8. **Verify:** rerun the reproducer, the focused tests, and the related suite.

## Rules

- No shotgun debugging: do not change several things at once.
- No disabling, skipping, or loosening a test to make it pass.
- No speculative dependency upgrades.
- If the evidence points outside the code (data, config, environment), say so and
  verify there.
- If two causes remain possible and you cannot distinguish them, report that
  instead of guessing.

## Output

- Reproduction: command and observed result.
- Root cause: the mechanism, with `file:line`.
- Evidence: what proves it.
- Fix and regression test.
- What remains unverified.

## Exit criteria

- The original scenario passes.
- The regression test fails without the fix and passes with it.
- No unrelated behavior changed.
- The explanation matches the evidence.

## Anti-patterns

- Changing code before reproducing.
- Treating a passing test as proof of the cause.
- Adding a retry to hide a race.
- Closing the bug without a regression test.
