---
name: ak-verify
description: "Map acceptance criteria to evidence before declaring work complete. Use at the close of Planned or Structural work, after implementation and review."
license: MIT
---

# ak-verify

Prove the result; do not assert it.

## When to use

- Before saying a task is done, except Planned-light.
- After implementation or a review fix.
- Before commit, PR, or handoff.

For Planned-light, inline evidence on the touched criterion is enough.

## Procedure

1. List every acceptance criterion.
2. For each one, identify the evidence: a test, a command, a rendered check, or a
   manual observation.
3. Run the evidence. Record the exact command and the result.
4. Mark each criterion `PASS`, `FAIL`, or `UNVERIFIED`.
5. Run the full test suite at close, not only the focused tests.
6. Check build, type check, and lint when the project defines them.
7. For UI work, verify the rendered result at the sizes it ships at; otherwise mark
   it `UNVERIFIED`.
8. Record the result in `.agent-kit/state/STATE.md` under Verification.

## Rules

- A criterion without evidence is `UNVERIFIED`, not `PASS`.
- `UNVERIFIED` is acceptable only with a reason and a next step.
- A green test suite does not prove product behavior by itself.
- Do not claim a command ran if it did not.
- Preserve failures and diagnostics; do not hide them behind a summary.

## Output

| Criterion | Evidence | Result |
|---|---|---|
| ... | command + excerpt | PASS / FAIL / UNVERIFIED |

Then state what passed, what failed, what did not run, and what remains.

## Exit criteria

- Every criterion has a result.
- Failures are fixed or explicitly reported.
- The full suite was run or its absence is explained.
- The state file reflects reality.

## Anti-patterns

- Declaring done because files were edited.
- Using "should work" as evidence.
- Running only the happy path.
- Hiding a failing test in a long log.
