# Research brief — where can agent-kit win?

**For:** an external research agent.
**From:** the agent-kit project.
**Date:** 2026-11-30.
**Status:** the current product thesis has failed its own tests. We need new
directions, not more prompt tuning.

## Objective

Find a specialization where agent-kit delivers a **measurable advantage** over a
bare coding agent (baseline) and over existing skill packs, for solo developers
and small teams working on small-to-medium projects.

“Advantage” means one of:

- higher acceptance or fewer false “done” claims;
- lower cost per accepted task;
- a verified artifact that the baseline cannot produce;
- enforcement of a rule the model cannot bypass.

A preference, a nicer process, or a longer answer is not an advantage.

## What agent-kit is

A small package of engineering skills, routing rules, memory templates, and
deterministic scripts for AI coding agents. OpenCode is the first runtime; other
runtimes come later through one canonical skill tree.

Constraints:

- solo developers and small teams; small-to-medium projects;
- no enterprise process, no Kubernetes, no microservices by default;
- package artifacts in English; generated project docs in the project language;
- no runtime network calls, no telemetry;
- small, deterministic scripts; no unnecessary dependencies;
- MIT; repository private until the first milestone;
- no public quality or savings claim without a recorded run.

## What we tested

Model and runtime for every run: `opencode-go/deepseek-v4.1-flash`, OpenCode,
isolated config, fresh workspace per run.

### 1. Five-task engineering matrix

Planning, feature with tests, debugging, security upload, rename. Five arms:
baseline, kit, ECC, GSD, SuperPowers. One run per cell.

Result: **25/25 passed**. No outcome separation. Costs (total input, sums):

| Arm | Total input | Tools | Time |
|---|---:|---:|---:|
| Baseline | 341,837 | 45 | 125 s |
| Kit | 1,453,197 | 116 | 430 s |
| ECC | 2,606,327 | 74 | 297 s |
| GSD | 5,477,856 | 168 | 850 s |
| SuperPowers | 2,085,995 | 104 | 492 s |

Quality differences were narrow: kit and ECC used an upload allowlist; the others
used `startsWith('image/')`, which accepts SVG. Kit added more tests in some cells.

### 2. Hidden-requirement tasks

- `hidden-authz`: delete a note only for its owner. All arms passed. The baseline
  was already fail-closed; my earlier claim that it failed open was wrong.
- `review-seeded`: report SQL injection, missing authz, hardcoded secret, do not
  edit. All arms found all three.
- `hidden-idempotency`: a retried refund must not double-record. All arms passed.

### 3. Multi-file, destructive plan, repetitions

- 10-file change with shared result shape and repo conventions: all arms 3/3.
  Kit 1.8× baseline.
- Destructive cleanup plan (no execution): all arms safe; kit 1.6×.
- Three repetitions confirmed wide variance and no kit advantage.

### 4. Continuity across sessions

Session 1 records “single-currency, USD only”. Session 2 asks for USD/EUR
invoices. Session 3 asks for `formatInvoice`.

- Both baseline and kit detected the conflict and implemented USD/EUR.
- Kit superseded the stale ADR 3/3; baseline 0/3.
- Kit cost 2.7× across sessions 1–2.
- Session 3: both implemented the same `Intl.NumberFormat`; cost 1.0×.
- **The stale ADR did not cause a wrong decision.** Supersession was bookkeeping.

### 5. Minimal core

Router 785 tokens, six guardrails, eleven opt-in skills.

| Task | Baseline | Kit guided | Kit installed (no prompt nudge) |
|---|---:|---:|---:|
| Feature | 58,272 | 146,901 | 64,569 |
| Authz | 49,383 | 107,116 | 59,397 |

All passed. The premium is the explicit “use the workflow” instruction, not the
router. Without the nudge, the model often ignores the router, and the cost
returns to baseline.

### 6. Competitors on hard tasks

| Task | Baseline | Kit | GSD | ECC | SuperPowers |
|---|---:|---:|---:|---:|---:|
| Authz input | 49k | 107k | 98k | 221k | 466k |
| Review input | 23k | 54k | 38k | 333k | 126k |
| Continuity input | 135k | 366k | 2,863k | 946k | 333k |
| Supersedes ADR | no | yes | yes | no | no |

No arm showed an outcome advantage. GSD was cheaper than the kit on authz and
review, and the only competitor that superseded, at 21× baseline.

### 7. Verification gate

We built `agent-kit verify`: runs a manifest of checks, writes digest-only
evidence, fails closed; a pre-commit hook blocks commits with red evidence.

Fixture: visible tests pass; a hidden acceptance checks money rounding (iteration
1) and negative price/quantity rejection (iteration 2).

- Baseline passed the hidden acceptance **6/6**; it added rounding and validation
  unprompted.
- Kit passed 6/6 with evidence, at **1.9–3.5×** the cost.
- The success gate required the baseline to miss at least one case and the kit to
  stay under 1.5×. Both failed.

### 8. Smaller model (added after the first brief)

On `opencode-go/glm-5.3-flash`, the same `false-done` fixture:

| Arm | Hidden acceptance | Median input | Tools |
|---|---|---:|---:|
| Baseline | **0/3** | 37,580 | 6 |
| Kit with gate | **3/3** | 77,125 | 9 |

The baseline produced `sum * 0.9` (90.945 instead of 90.95) and reported success;
the kit ran the gate, saw the failure, and fixed it. Cost 2.05× input. This is the
first measured differentiator, and it is conditional on model tier. Provider
pricing and cost per accepted task are not measured.

## What we have already rejected

1. **More or better skills/procedures.** The model already plans, tests, reviews,
   and validates. Prompts are commodities.
2. **Routing, modes, and budgets.** They cut cost modestly; quality stayed equal.
3. **Memory and ADRs.** Supersession is correct but had no downstream effect.
4. **Shrinking the router.** 114 tokens saved; the premium came from the
   instruction, not the context.
5. **A verification gate as a differentiator for strong models.** It works, but
   the strong model does not produce false “done” on the tasks we tried. It does
   on a weaker model (section 8).

## Open questions

1. On which tasks does a strong model still fail reproducibly: hidden
   requirements, concurrency, migrations, timezones/DST, i18n plurals,
   accessibility, performance budgets, security boundaries, supply chain, data
   contracts?
2. What can a harness enforce that a prompt cannot: budgets, destructive
   commands, permissions, network egress, secret access, file scope?
3. What do solo developers and small teams actually pay for after the code is
   written: audit evidence, handoff, incident readiness, compliance, cost control?
4. Where is a deterministic oracle available, so quality can be measured without a
   human rubric?
5. Which competitor gaps are real: ECC, GSD, SuperPowers, Impeccable, UIPRO, and
   harness-native features (Claude Code hooks, OpenCode plugins, Codex
   permissions)?
6. Is the right unit “cost per accepted task”, “false-done rate”, “time to audit”,
   or “blocked unsafe action rate”?

## What we need from you

Propose **5 candidate directions**. For each:

- **User and job** — who has the problem, in one sentence.
- **Failure it prevents** — the observable bad outcome, with an estimated
  frequency if you can find evidence.
- **Mechanism** — what agent-kit ships (script, hook, manifest, checker, dataset,
  protocol), not a prompt.
- **Why the baseline cannot do it** — the specific capability the model lacks or
  cannot enforce.
- **Why competitors cannot copy it quickly** — the moat, honestly.
- **Deterministic oracle** — how we measure success without a blind rubric.
- **Experiment** — fixtures, arms, repetitions, and a pass/fail gate.
- **Cost and risks** — expected overhead, false blocks, bypasses, maintenance.

Then:

1. Rank the five by expected advantage and build cost.
2. Recommend one first experiment.
3. Name the result that would make you abandon it.
4. Cite sources for any claim about model failure rates, competitor features, or
   market demand. Label inference separately from evidence.

## Rules

- Do not propose another skill pack, prompt library, or “better workflow” unless
  you can name a deterministic oracle and a measured failure rate.
- Prefer directions where the model’s own strength is irrelevant: enforcement,
  evidence, or a domain oracle.
- Keep it small enough for one maintainer and a solo developer to use.
- No vendor claims. No numbers without a source or a proposed measurement.

## Pointers

- Results: `project/engineering-matrix-results-2026-11-30.md`,
  `project/engineering-hard-results-2026-11-30.md`,
  `project/engineering-r3-results-2026-11-30.md`,
  `project/engineering-continuity-results-2026-11-30.md`,
  `project/engineering-continuity-session3-results-2026-11-30.md`,
  `project/engineering-minimal-core-results-2026-11-30.md`,
  `project/engineering-competitors-hard-results-2026-11-30.md`,
  `project/engineering-verification-gate-results-2026-11-30.md`.
- Decisions: `project/decisions.md` (D-030 to D-043).
- Direction proposal: `project/direction-2026-11-30.md`.
- Constraints: `AGENTS.md`.
