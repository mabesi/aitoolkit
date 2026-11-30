---
name: ak-implement
description: "Implement a planned change with behavior-first tests and the smallest correct diff. Use after requirements are clear, for business logic, APIs, refactors, and bug fixes with a known cause."
license: MIT
---

# ak-implement

Implement the agreed change without widening its scope.

## When to use

- Planned or Structural work with acceptance criteria.
- A bug fix whose root cause is already proven.
- A refactor that must preserve behavior.

Skip when the cause is unknown (use `ak-debug`) or the requirements are unclear
(use `ak-task`).

## Before editing

1. Read the target code, its callers, its tests, and the relevant contracts.
2. Confirm the acceptance criteria and the mode.
3. Find the closest existing pattern and reuse it instead of inventing a new one.
4. If the change alters a public contract, state the impact before editing.

## Procedure

1. Write a failing test for the next behavior. Run it and confirm it fails for the
   intended reason.
2. Make the smallest change that passes.
3. Run only the tests related to the touched files.
4. Refactor only what the change touched; keep behavior fixed.
5. Repeat for each acceptance criterion.
6. Full suite at close for Planned/Structural; for Direct, focused tests plus
   affected callers.

## Test rules

- Test behavior and contracts, never private internals.
- A mock must match the real dependency's signature and failure modes.
- Do not assert on details a refactor may change.
- Every bug fix gets a regression test.
- Keep tests independent and fast.

## Change rules

- No unrelated refactors, formatting sweeps, or dependency upgrades.
- No premature abstraction for a single use.
- No duplicated utility when the project already has one.
- Preserve existing error handling and logging conventions.
- Keep the diff reviewable: one concern per change.

## Output

- What changed and why.
- Tests added or updated, with the command run.
- Anything left `UNVERIFIED`.

## Exit criteria

- Acceptance criteria are covered by tests or evidence.
- Focused tests pass; the full suite passes or the failure is explained.
- No unrelated files changed.
- Public contract changes are documented.

## Anti-patterns

- Writing code before a failing test.
- Mocking away the behavior under test.
- Fixing a symptom instead of the proven cause.
- Hiding a failure by skipping or weakening a test.
