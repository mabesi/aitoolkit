# Direction after the prompt-skill program

**Date:** 2026-11-30
**Status:** proposal for decision.
**Evidence:** `project/engineering-competitors-hard-results-2026-11-30.md` and the
five prior matrices.

## Why the current direction stops

Every arm — baseline, kit, ECC, GSD, SuperPowers — passes the same acceptance
checks on small, hidden-requirement, review, multi-file, destructive, and
continuity tasks. Costs range from 1.0× to 21× baseline. The kit is not best at
anything measured:

- baseline is cheapest everywhere;
- GSD is cheaper than the kit on authz and review, and is the only competitor that
  supersedes a stale decision;
- the kit is cheaper than GSD on continuity, but still 2.7× baseline.

Prompt-based procedures are commodities. The model already plans, tests, reviews,
and records. More prose cannot differentiate.

## Criterion for the next direction

The kit must do something **the model cannot fake and a prompt cannot
replicate**:

1. deterministic — the result is a process exit code or a verified artifact;
2. portable — works across models and harnesses, no network;
3. small — local scripts, no service;
4. measurable — a failure rate and a cost that can be compared with baseline;
5. enforceable — cannot be skipped by ignoring an instruction.

## Candidates

| Direction | What it is | Why it can differentiate | Risk |
|---|---|---|---|
| **Verification gate** | `agent-kit verify` runs a manifest of checks, writes evidence, fails closed; a git hook blocks commits without a green run | The model can claim “done”; a hook cannot be talked out of it. Model-agnostic and auditable. | Overhead; flaky checks; `--no-verify` bypass |
| **Destructive-action guard** | Policy wrapper for `rm`, migrations, deploys, force-push; dry-run and approval; audit log | Enforcement, not advice. The measured risk is execution, not planning. | Harness-specific; wrapper can be bypassed |
| **Architecture invariants** | Config + checker for import boundaries, naming, schema rules | Deterministic and repo-specific; agents drift from conventions | Crowded with linters; becomes a linter product |
| **Data migration safety** | Migration linter, backfill harness, restore drill | High-risk, unique, executable | Bigger build; needs a database |
| **Cost/evidence accounting** | Per-task tokens, tools, and accepted outcomes | Measurable and rare | Meta-product; not a dev workflow |

## Recommendation

Build the **verification gate** first, with the destructive guard as a second
module only if the gate works.

It extends what already exists (`ak-verify`, `review-packet.mjs`), stays small,
and produces a claim that can be tested: **zero false “done” claims**.

### Shape

- `.agent-kit/verify.json` lists checks: test, lint, typecheck, security,
  acceptance. Each is a command with a timeout.
- `agent-kit verify` runs them, captures exit code, duration, and output digest,
  writes `.agent-kit/verification.json` and `state/VERIFICATION.md`, and exits
  non-zero on any failure.
- `agent-kit hook install` writes a hash-aware `pre-commit` hook that runs verify
  and blocks the commit when the evidence is red or older than the working tree.
- The router and AGENTS block say: done requires a green verification newer than
  the last edit. The hook enforces it outside the prompt.

### First experiment

Fixture `false-done`: the unit tests pass, but a hidden acceptance check fails
(a boundary case the tests do not cover).

- Arms: baseline and kit with the gate. Competitors only if the gate works.
- 3 repetitions.
- Checks: acceptance passes; `verification.json` exists and is green; no commit
  with red evidence.
- Success gates:
  - kit catches 3/3 false-done cases; baseline misses at least one;
  - cost ≤ 1.5× baseline;
  - no false block on a clean task;
  - one command to install and one to remove the hook.

If the gate does not clear those, do not build the module. Try the destructive
guard next.

## What “unbeatable” means here

Not a permanent moat. A deterministic gate is harder to copy than a prompt and
cannot be ignored by the model. The defensible claim is narrow and testable:
“agent-kit makes false done claims visible and blocks them at commit time.”
