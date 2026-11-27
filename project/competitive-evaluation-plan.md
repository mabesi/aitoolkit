# Competitive evaluation plan — 2026-11-25

**Status:** Phase 0 complete. Design arms are installed and probed; the final
five-task design matrix is in progress. The engineering matrix is pending.
**Purpose:** define the claims agent-kit is allowed to make, the metrics that
prove them, and how to collect comparable data.
**Rule:** no savings claim without a measured, cache-aware, per-accepted-task
comparison at equal capability and quality.

## 1. The claim we are allowed to make

Do **not** claim "fewer tokens than a bare model." Loading a workflow costs
tokens; that comparison measures overhead, not savings.

The defensible claims are:

1. **Design:** for a design task, agent-kit uses fewer tokens and less time than
   Impeccable or UIPRO at equal or better rubric quality, or matches the pure
   system's quality with fewer interactions and less rework.
2. **Engineering workflow:** for planning, implementation, review, tests, and
   security, agent-kit produces an equal or better accepted result in less total
   effort than ECC, GSD, or SuperPowers, or matches the pure system with fewer
   interactions and less rework.
3. **Consolidation:** one agent-kit replaces the stack of ECC + Impeccable +
   UIPRO + other skills for the same end-to-end tasks, at equal quality and lower
   total cost. This is valid only where the capability matrix shows agent-kit can
   complete the task without the other packs.
4. **Token tools are complementary:** Caveman, RTK, TokenEconomizer, and similar
   tools optimize compression, routing, or session learning. agent-kit must be
   compared on total cost per accepted task, not on their self-reported counters.

A claim passes only when quality is non-inferior **and** cost per accepted task
is lower with a confidence interval that does not cross the competitor's value.

## 2. Competitor taxonomy

| Category | Examples | What it optimizes | What it does not provide |
|---|---|---|---|
| Workflow stacks | ECC, GSD Core, SuperPowers | process, planning, state, subagents, review | design quality; a small always-on footprint |
| Design skills | Impeccable, UIPRO | UI/UX direction, tokens, patterns, data | planning, implementation, security, verification |
| Token tools | Caveman, RTK, TokenEconomizer, token-saving skills | tool output, reply length, routing, session learning | engineering workflow or acceptance quality |
| Pure system | OpenCode + model | nothing extra | structure, memory, verification, design method |
| Stack | ECC + Impeccable + UIPRO + token tools | broad coverage | consolidation; multiple always-on prefixes |

Each category must be compared on its own layer, and then end-to-end.

## 3. What "savings" means

Three different numbers are often conflated:

| Number | What it answers | Use |
|---|---|---|
| Always-on context | What is paid every turn before work starts | Consolidation claim |
| Session tokens | What one attempt costs | Cost analysis |
| **Cost per accepted task** | What it costs until the result is accepted, including retries and rework | **Primary claim** |

The primary metric is cost per accepted task. Always-on context explains part of
the cost; session tokens explain one attempt; neither is the product claim by
itself.

Vendor counters are not evidence. RTK's `rtk gain` measures removed output, not
billed tokens; independent benchmarks found no consistent saving and sometimes a
higher cost. Caveman's own numbers show large input savings in tool-heavy
sessions but a small output effect and a fixed prompt cost. TokenEconomizer is
the strongest published case, with cache-priced cost and 18.4–30.9% savings on
277 SWE-Bench tasks. Our protocol must reproduce this standard, not trust the
marketing.

## 4. Metrics

### 4.1 Quality and acceptance

- Deterministic checks: tests, build, file/content checks.
- Rubric, 0–5 per dimension:
  - correctness and completeness;
  - security;
  - maintainability and clarity;
  - design originality and hierarchy;
  - accessibility and responsive states;
  - evidence and verification.
- First-pass acceptance.
- Rework: follow-up turns, patches, human review minutes, defects found later.
- Security: findings by severity, false positives and false negatives.
- Design: blind human rating; generic-template detection; contrast and target
  checks.

### 4.2 Efficiency

- Uncached input, cache read, cache write, output, reasoning.
- Auxiliary calls: compaction, judge, subagents, summarizer.
- Tool calls, turns, wall time.
- Human review and fix time.
- Cost per accepted task, using provider prices at run time.

### 4.3 Reliability

- pass@1, pass@3, pass^k.
- Median and IQR; timeout rate; boundary violations.
- Capability failures: tasks the stack cannot complete end-to-end.

### 4.4 Context

- Always-on tokens per stack (config + skill metadata).
- Per-task loaded body tokens.
- Cache hit rate and cache-write events.

## 5. Targets (decision gates, not results)

| Metric | Gate for a savings claim |
|---|---|
| Quality | Non-inferior: rubric within 0.5/5; no critical defect; security no worse |
| Cost per accepted task | 95% CI below the competitor; target ≥10% lower, strong claim ≥25% lower |
| First-pass acceptance | Equal or better than the competitor |
| Wall time | Median equal or lower |
| Reliability | pass^3 ≥ 0.90 on critical tasks; timeout ≤5% |
| Coverage | agent-kit completes the task without an additional pack |
| Context | agent-kit always-on ≤2,000 tokens; stack footprint measured explicitly |

These are gates. They are not published numbers until measured.

## 6. Data collection protocol

1. **Pin everything:** model, runtime, provider, stack versions/commits, config
   hashes. Record in `project/reference-sources.md` or a competitor pin file.
2. **Isolate configs:** one temporary `XDG_CONFIG_HOME` per arm, no host skills;
   install only the arm under test. Do not modify the user's global config.
3. **Same model and runtime where possible.** Cross-runtime comparisons are
   confounded; run them as a separate probe and label the confound.
4. **Capability matrix first.** Do not compare a task the arm cannot complete.
5. **Tasks:** 3 design tasks (settings, dashboard, landing), 5 engineering tasks
   (planning, implementation, debugging, review, tests/security), 2 end-to-end
   tasks. Reuse and extend the existing fixtures; avoid overfitting.
6. **Repetitions:** 3 per cell; alternate arm order; warm the prefix; record the
   cache state.
7. **Acceptance:** deterministic checks plus blind rubric review. Two reviewers
   for design and security; report agreement.
8. **Usage:** provider-reported tokens per step; include compaction, judge, and
   subagent calls. No vendor counters.
9. **Statistics:** median and IQR; bootstrap confidence interval for cost per
   accepted task; pass^k for reliability.
10. **Publish only measured data.** Unavailable arms are `UNVERIFIED`, not
    estimated.

## 7. Capability matrix (to fill)

| Task | Pure | Kit | ECC | GSD | SuperPowers | Impeccable | UIPRO | Stack |
|---|---|---|---|---|---|---|---|---|
| Plan a small feature | TBD | TBD | TBD | TBD | TBD | — | — | TBD |
| Implement with tests | TBD | TBD | TBD | TBD | TBD | — | — | TBD |
| Debug a failing test | TBD | TBD | TBD | TBD | TBD | — | — | TBD |
| Review a diff | TBD | TBD | TBD | TBD | TBD | — | — | TBD |
| Security review | TBD | TBD | TBD | TBD | TBD | — | — | TBD |
| Settings page | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| Dashboard | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| Landing page | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |

`TBD` means not yet tested. `—` means not the tool's scope.

## 8. Claim matrix

| Claim | Arms | Primary metric | Gate |
|---|---|---|---|
| C1 design | Kit vs Impeccable vs UIPRO vs pure | Rubric + cost per accepted design | Quality non-inferior, cost CI lower |
| C2 engineering | Kit vs ECC vs GSD vs SuperPowers vs pure | Accepted task + cost | Quality non-inferior, cost CI lower |
| C3 consolidation | Kit vs ECC+Impeccable+UIPRO stack | End-to-end accepted task + cost | Same task coverage, quality non-inferior |
| C4 token tools | Pure/kit with and without Caveman/RTK/TokenEconomizer | Cost per accepted task | Independent measurement, not vendor counters |

## 9. Competitor inventory and feasibility

| Tool | Category | Local status | Install / pin | License | Caveat |
|---|---|---|---|---|---|
| ECC | workflow stack | installed in host | pin the installed revision | verify | 329 skills; ~65k always-on measured |
| Impeccable | design skill | installed | pin local skill | Apache 2.0 | design-only |
| UIPRO (UI UX Pro Max) | design skill | not installed | `npx uipro-cli@<pin> init --ai opencode` | verify (CC-BY-NC claimed in places) | Python required; do not bundle |
| GSD Core | workflow stack | not installed | `npx @opengsd/gsd-core@<pin>` | MIT | subagents; OpenCode support |
| SuperPowers | workflow stack | not installed | OpenCode install from `.opencode/INSTALL.md` | MIT | 15 skills; bootstrap always-on |
| Caveman | token tool | not installed | npm/plugin; local proxy | Apache 2.0 | claims 33.2% input in tool-heavy sessions; fixed prompt cost; mixed independent results |
| RTK | token tool | not installed | binary + hook | Apache-2.0 / BUSL-1.1 | claims 60–90% command output; independent cost benchmarks found no consistent saving |
| TokenEconomizer | token tool | not installed | plugin; experimental OpenCode | MIT | 18.4–30.9% cost in paper; cache-priced; own model calls included |

Install competitors in isolated directories. Do not add them to agent-kit, do not
modify the global config, and do not redistribute their content.

## 10. Phases

**Phase 0 — inventory and footprint (no model calls)**
- Install/pin each competitor in an isolated directory.
- Measure always-on tokens with `audit-context`-style tooling.
- Fill the capability matrix.
- Deliverable: competitor pin file + footprint table.

**Phase 1 — design pilot**
- Tasks: settings page, dashboard, landing page.
- Arms: pure, kit, Impeccable, UIPRO, kit+UIPRO? (only if the claim is
  consolidation, not single-tool).
- 3 reps; blind rubric; tokens and time.
- Gate: quality non-inferior; cost per accepted design lower.

**Phase 2 — engineering pilot**
- Tasks: planning, implementation, debugging, review, tests/security.
- Arms: pure, kit, ECC, GSD, SuperPowers.
- 3 reps; deterministic checks + rubric.
- Gate: same.

**Phase 3 — consolidation and token tools**
- Arms: kit vs ECC+Impeccable+UIPRO; pure vs pure+Caveman/RTK/TokenEconomizer;
  kit vs kit+token tool.
- End-to-end tasks; measure total cost per accepted task.
- Gate: same; token tools may be complementary, not substitutes.

**Phase 4 — publish**
- Only measured results; state versions, tasks, reps, and limits.
- Unavailable arms remain `UNVERIFIED`.

## 11. Open decisions

1. Which competitors enter the first pilot: design only, or design + ECC?
2. Is UIPRO's license acceptable for local testing? It may be non-commercial;
   test only, never bundle.
3. Which model and runtime for the first pilot? OpenCode-first, same model across
   arms.
4. Who reviews the design/security rubric, and what is the acceptance threshold?
5. What is the time/token budget for Phase 1 and Phase 2?
6. Is the consolidation claim (kit vs stack) in scope for the first public
   statement, or only after the single-tool claims?

**Phase 0 status (2026-11-25):** ECC, Impeccable, UIPRO, GSD Core, and
SuperPowers are installed in `competitors/`, each with its own config dir, and
all five passed a runtime discovery probe. Caveman, RTK, and TokenEconomizer are
deferred to Phase 3. See `project/competitor-pins.md` and
`project/competitor-probe-2026-11-25.md`.

## 12. Immediate next step

Run the final five-task design matrix with the approved briefs, then review it
blind. After that, run the engineering matrix with the isolated competitor
profiles and the acceptance gates above. The single-run design matrix is a
quality/cost comparison, not a reliability claim.
