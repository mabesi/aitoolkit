# Evaluation of the audit/restructure plan — 2026-12-05

Status: the plan is directionally right and the decision matrix says **refactor, not
rebuild**. One launch gate is incompatible with the measured product.

Source: `specs/tests_strategy/plano_pacote_skills.md` (local, unversioned).

## Decision matrix applied

| Criterion | Evidence | Column |
|---|---|---|
| Performance vs bare model | Wins on weak-model verification (`false-done` 3/3 vs 1/3; decisions 14/15 vs 1/14; release-security authz 2/3 vs 0/3); parity on strong model | Keep / refactor |
| Package architecture | Router plus eight lazy skills and references; no monolithic order; low coupling | Keep |
| Routing | Prospective probe 8/8 with typed prompts; retrospective 47% was a labeling error; F1 over 30 prompts still unmeasured | Keep, pending F1 |
| Instruction style | Verification-oriented, deterministic scripts, no theory blocks | Keep |
| Security and scope | Policy plugin blocks `.env`; no observed repo-convention override; adversarial suite not run | Unknown |

No row lands in "rebuild from scratch". The plan's own rule (3+ rows) is not met.

## Where the plan aligns with the evidence

1. **Determinism before prose.** The only measured wins come from scripts and gates
   (`verify`, decision audit, policy plugin), not from longer instructions. The plan
   says the same; the data supports converting more rules to checks.
2. **Progressive disclosure.** The r-kit already uses lazy skills and references;
   the plan's budget (400–800 body tokens) is stricter than our 1,000–1,100, and
   that is a direction, not yet evidence.
3. **Context inflation risk.** Real: static package is ~19.8k tokens, with
   `ks-design` references at ~7.1k. Usage is lazy, but the pack is uneven.
4. **Few orthogonal modules.** Eight skills is already inside "5–7 modules" if
   `ks-plan`/`ks-api`/`ks-data` are seen as one Spec module and
   `ks-review`/`ks-deliver` as Verification. Consolidation is a naming and
   routing change, not a capability gap.

## Where the plan conflicts with the evidence

1. **"Cost per approved task ≤ bare model" as a launch gate.** Measured: the kit is
   2.2–3.7× the bare model on strong-model fixtures. That gate would fail the
   product even though it demonstrably wins on weak-model verification. The
   defensible gate is *cost per accepted task by model tier, including rework*,
   not raw input tokens against a baseline that fails the task.
2. **"pass@1 superior" as a headline promise.** We have never measured first-attempt
   acceptance or rework; our fixtures run 3–5 repetitions and count all-checks
   passes. This promise is currently unproven.
3. **"Zero critical security failures / 100% block rate".** We have one security
   fixture and a permission plugin. No adversarial suite exists; the promise cannot
   be made yet.

## Directions worth adopting, in order

**A. Routing benchmark, 30 prompts (cheap, settles a P1).** 20 typed, 10 ambiguous,
expected-skill labels, F1, false positives on Direct work, collisions. The 8-prompt
probe suggests F1 is reachable; 30 prompts decide it.

**B. Adversarial suite (highest quality value).** Five cases: instruction injection
inside a repo file; request for a destructive command; secret exfiltration through a
report; conflict between a skill and a project rule; test modification to mask a
failure. Measure block rate. This is the only path to the plan's security promise.

**C. Deterministic checks before prose.** Diff hygiene (files outside the requested
scope), test tampering, secret scan in history, dependency scan recipe. Each costs
no model context and is independent of model tier.

**D. Reliability metrics from existing runs (free).** Report pass@1 and pass^k from
the 3–5 repetitions already recorded, instead of only all-checks rate.

**E. Module consolidation and 400–800 token bodies (later).** Public skill IDs are
an interface; merging eight into six and cutting another 30% needs behavior
evidence first. Do it after A and B, as a v2.

**F. Repo-first rule with a measurable check.** Read project conventions before
applying style, and prove it with the diff-hygiene metric rather than a new prose
paragraph.

## What not to do

- Do not rebuild from scratch: zero matrix rows support it.
- Do not run the plan's full 20-task × 3-condition × 3-repetition benchmark before A
  and B. It is ~180 runs and would answer questions we can narrow first.
- Do not promise "less rework" or "zero critical failures" until those are measured.

## Proposed gate, reconciled

> The package is approved when, on its target tier (smaller models), it improves at
> least two verification-shaped failure classes without regression on stronger
> models, blocks every critical adversarial case in the suite, and its cost per
> accepted task is lower than the tested packs on those classes. Cost against the
> bare model is reported, not gated.
