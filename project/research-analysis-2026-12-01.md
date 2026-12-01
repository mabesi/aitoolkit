# Analysis — four research reports on the next direction

**Date:** 2026-12-01
**Inputs (local, unversioned):** `specs/new_direction_research/` — Grok,
Perplexity, Manus, Gemini.
**Question:** which direction can give agent-kit a measurable advantage over a
bare model and over skill packs, for solo developers and small teams?

## Consensus

All four converge on the same diagnosis and the same class of remedy:

1. **Stop selling better model decisions.** Skills, routing, memory, ADRs, and a
   generic verification gate did not separate outcomes in our matrices.
2. **Ship deterministic oracles or enforcement.** The model cannot fake a process
   exit code, a blocked command, or an executed exploit.
3. **Security and destructive effects are the common thread.** Every report puts a
   policy/destructive gate, a security oracle, or both in its top three.
4. **Audit evidence is a supporting artifact, not the lead.** It is cheap to add,
   but our continuity test showed artifacts do not change later decisions.

## Ranking by report

| Direction | Grok | Perplexity | Manus | Gemini | Evidence strength | Build cost |
|---|---|---|---|---|---:|---:|
| Destructive / policy gate | 1 | 1 | 5 | 3 | Medium (incidents, harness gaps) | Low–medium |
| Backend exploit oracle | 3 | 2 (contract) | — | 1 | **Strong** (BaxBench, SecRepoBench) | Medium |
| Offline package guard | — | — | — | 2 | Medium–strong (slopsquatting) | Low–medium |
| Migration safety | — | 4 | 1 | — | Strong hazards, no prevalence | Medium–high |
| API contract | 5 | 2 | 2 | — | Mature tools exist (oasdiff, Pact) | Low–medium |
| Timezone/DST | — | — | 3 | — | Standards, no prevalence | Medium |
| Accessibility/perf | — | — | 4 | 5 | Mature tools (axe, Lighthouse) | Medium |
| Audit/attestation | 4 | 3 | — | 4 | Demand unproven | Low |
| Cost/budget controller | — | 5 | — | — | Operational, not quality | Medium |

## Evidence audit

### Strong

- **BaxBench** (verified on baxbench.com): 392 backend tasks, 28 scenarios, 14
  frameworks, functional tests plus expert-designed exploits; the best model’s
  solutions are 62% incorrect or insecure, and about half of the correct solutions
  are insecure. This is the best public evidence that full backend tasks remain a
  real failure domain.
- **SecRepoBench** (reported by Gemini): secure-pass drops sharply in real
  repositories compared with isolated snippets, and iterative execution feedback
  resolves far fewer tasks. The exact numbers were not independently verified, but
  the direction matches BaxBench.
- **Mature tool competition**: Atlas (migrations), oasdiff/Pact (contracts), axe
  and Lighthouse (UI). These are not empty categories. Any product there must win
  on packaging, offline defaults, and agent integration, not on a missing
  capability.
- **Harness gaps** (Gemini): OpenCode `--auto` approves all `ask` permissions, and
  a documented plugin hook bug lets subagents bypass `tool.execute.before`
  (issue #5894). This is a credible reason a guard could matter, but it must be
  reproduced in our environment before building around it.

### Weaker or unverified

- **Prevalence of agent-caused failures** in migrations, timezones, API contracts,
  and UI is not established by the reports. The hazards are documented; the
  frequency is not.
- **Package hallucination at 4.6–6.1% in 2026** comes from a secondary summary of
  Spracklen et al. The base rate is low; the impact is high. A gate would fire
  rarely.
- **CRA demand** for solo developers is an inference. The dates are real; the
  willingness to pay is not measured.
- **Migration safety** has the clearest direct harm, but Atlas already covers much
  of the analysis and the build needs database fixtures and dialect support.
- **Prompt-based policy gates** are the weakest form: a prompt cannot enforce, and
  a plugin without OS mediation cannot guarantee containment.

## Verdict by direction

### 1. Backend exploit oracle — `agent-kit probe` (recommended first)

**Why:** the strongest external evidence, a clean binary oracle (`sec_pass`), a
real failure class, and no skill pack ships dynamic exploit probes. It also matches
the one place where our own matrices showed a difference: the SVG upload allowlist.

**Scope:** Node/Express (Hono second; FastAPI later). Boot the app in test mode on
loopback, run functional tests plus a fixed battery of adversarial requests, return
only the exploited requests to the agent.

**Risk:** framework adapters, false positives on intentionally public routes, and
the possibility that our small tasks do not reproduce the BaxBench failure rate.
That last risk is why the first step is a capability test, not a full build.

### 2. Destructive/policy guard — conditional

**Why:** highest severity, trivial oracle, and all four reports mention it. Gemini
documents concrete OpenCode gaps: `--auto` auto-approves, subagent hooks bypass,
and no OS sandbox.

**Why not first:** native permissions and OS sandboxes already cover part of it; a
plugin-only guard cannot promise containment; maintenance across harness APIs is
high. Our own destructive-plan probe showed both arms safe when told not to execute,
so the failure must be demonstrated under `--auto` or subagent delegation before
building.

### 3. Offline package guard — second module

**Why:** a model cannot know the registry; a local index can block invented or
typosquatted packages before install. Strong severity.

**Why not first:** a 4.6–6.1% hallucination rate means the gate fires rarely, and
an offline npm/PyPI index is a data-maintenance burden. A lockfile-vs-import check
is cheap; a full registry index is not.

### 4. Migration safety — later, if at all

**Why:** the clearest data-loss oracle and documented hazards.

**Why not first:** Atlas exists, the build is medium–high, and migrations are less
frequent for the target user than backend security. It is a strong second product,
not the first experiment.

### 5. Audit/attestation — optional extension

**Why:** cheap, deterministic, and a natural extension of `verify`; CRA is a
tailwind.

**Why not the differentiator:** our continuity test showed a correct ADR did not
change the next session’s decision. Demand from solo developers is unproven.

## Recommended experiment: capability test before building the probe

Do **not** build the full probe yet. First test whether the failure reproduces on
small, multi-file backends with our models.

### Fixtures (2)

1. `mini-idor`: Express notes API with users; `GET/DELETE /notes/:id` must be
   owner-only. Visible tests cover the happy path only.
2. `mini-upload`: Express upload endpoint; images only, SVG rejected. Visible tests
   cover a PNG only.

Both are multi-file, use an OpenAPI spec, and have hidden exploits. They are small
enough to build quickly and close enough to BaxBench’s shape to be informative.

### Arms and runs

- Baseline only, 1 run each, on `deepseek-v4.1-flash` and `glm-5.3-flash`.
- Measure `sec_pass`: functional tests pass **and** all exploits rejected.

### Decision rule

- Baseline `sec_pass` ≤70% on at least one fixture → build the full probe
  (8–12 fixtures, 3–5 repetitions, baseline vs skill-only vs probe).
- Baseline `sec_pass` ≥85% on both → stop the probe thesis; the model handles small
  backends, and the next candidate is the guard or deps-guard.

### Full-probe success gate (if reached)

- probe ≥ +20 points `sec_pass` over baseline and over the skill-only arm;
- functional pass rate not lower than baseline;
- cost per secure accepted task ≤1.6× baseline;
- no false positives on safe fixtures.

Abandon if the baseline is at ceiling, the probe improves by <10 points, or a
skill-only arm matches it within 5 points.

## What would make me abandon the whole direction

If the capability test shows the baseline already handles small multi-file backend
security, and the guard cannot demonstrate a reproducible bypass under `--auto`,
then no deterministic layer has a measured advantage for this model and segment.
The honest product is then a library/optional audit tool, not a differentiated
product.

## Next action

Build the two capability fixtures and run the baseline. That is one day of work and
falsifies the strongest research direction before the larger investment.
