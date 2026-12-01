# Workflows

Ceremony should match risk and intent, not file count.

## Intent first

Name what the developer wants before choosing a path. A request can have more
than one goal; keep the order.

Skills are optional references; load one only when it changes the outcome.

| Intent | Lead | Then |
|---|---|---|
| Review | `ak-review` | `ak-verify`; no edits unless asked |
| Security | `ak-secure` | `ak-verify`; findings before fixes |
| API | `ak-api` | contract, errors, versioning, tests |
| Docs | `ak-docs` | type, audience, examples, docs-as-code |
| Data | `ak-data` | model, migration, backfill, backup |
| Backend | `ak-backend` | architecture, data/API, auth, ops |
| New design | `ak-design` | brief, direction, `DESIGN.md` |
| Visual refresh | `ak-design` | preserve structure, identity, copy |
| New project | `ak-task` | `ak-design` if UI, implement, verify |
| New feature | `ak-task` | implement, verify, review |
| Bug | `ak-debug` | verify, regression test |

A review request is not permission to redesign. A security request is not
permission to refactor. A visual refresh preserves behavior and structure; a new
project starts from the brief.

## Risk dimensions

Score every request on:

- **Impact:** contracts, modules, and users affected.
- **Risk:** consequence of a wrong change.
- **Uncertainty:** missing requirements or unknown behavior.
- **Reversibility:** ease of undo without data or external impact.

File count is a hint, never the trigger.

## Modes

| Mode | Trigger | Ceremony |
|---|---|---|
| Direct | Local, reversible, no sensitive surface | Change, focused test, concise answer |
| Planned | Bounded feature, several files, or a sensitive surface | Mini-spec, incremental work, verification, review |
| Structural | New module, schema/auth change, systemic refactor | Short interview, one ADR/spec, checkpoints, full gate |

**Escalation floor:** auth, authorization, secrets, persistence, public
contracts, migrations, payments, and agent configuration start at Planned.
Escalate mid-task when evidence raises risk and state the reclassification.

## Stop conditions

- **Direct:** read the target and its test, edit, run the focused test, stop. No
  repository map and no full suite.
- If `state/STATE.md` exists, read it first; do not re-explore the repository to
  rediscover the task.
- Exploration budget: 8 reads or 3 rounds, then report gaps and proceed with a
  stated assumption.
- **UI:** stop after the checks pass and one rendered validation succeeds.

## Acceptance criteria

A criterion is observable and testable. Use given/when/then, or a concrete
command and expected result. Keep it under 20 lines for Planned work.

## Implementation

- Read the code, callers, tests, and contracts first.
- Write a failing test for the behavior.
- Make the smallest change that passes.
- Run focused tests during work; the full suite at close.
- No unrelated refactors or dependency upgrades.

## Verification

For every criterion:

1. Identify the evidence: test, command, rendered check, or observation.
2. Run it and record the command and result.
3. Mark `PASS`, `FAIL`, or `UNVERIFIED`.
4. Record the result in `STATE.md`.

A criterion without evidence is `UNVERIFIED`, not `PASS`.

## Review

Two passes:

1. **Spec conformance:** does it satisfy the request and criteria?
2. **Quality:** bugs, races, state leaks, coupling, duplication, security,
   tests, migration risk.

Use `review-packet.mjs` so the review sees the full working tree: staged,
unstaged, and untracked files, from the merge base. Report only real findings:

`file:line — severity — problem — fix`

## Debugging

1. Reproduce and record the exact command and result.
2. Preserve the failing evidence.
3. Form hypotheses and rank them by evidence.
4. Investigate one at a time.
5. Prove the mechanism of the root cause.
6. Fix the cause.
7. Add a regression test that fails without the fix.
8. Verify the original scenario.

## Alternatives

When a request is fragile, duplicated, or clearly suboptimal, implement or
propose it and offer at most two concrete alternatives with trade-offs. Do not do
this for trivial edits.

## Pre-mortem

For Planned and Structural work, ask: "If this fails in three months, what is the
most likely cause?" Add the answer to the criteria or the ADR.
