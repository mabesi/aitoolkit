# Single-package analysis — what to keep, what to drop, what to rebuild

**Date:** 2026-12-01
**Inputs:** three research reports and two single-package proposals in
`specs/packs_persist_research/` (local, unversioned), plus the agent-kit
measurements recorded in `project/`.
**Question:** can one self-sufficient package serve a solo developer or small team
from conception to delivery, without becoming another token-heavy skill pack?

## 1. What the research converges on

All reports agree on four points:

1. **Generalist prompt packs do not improve outcomes on strong models.** Our
   matrices found parity at 1.6–21× the cost. The ETH Zurich AGENTS.md study
   (reported by the research) found LLM-generated context files *reduced* success
   by ~3% while raising cost by ~20%.
2. **Compact, domain-specific skills help where the model lacks prior knowledge.**
   SkillsBench reports +16.6 pp average, but software engineering only +4.5 pp in
   v1 and +11.6 pp in v1.1; compact skills (+18.9 pp) beat long documentation
   (+5.7 pp); 2–3 skills per task (+20.0 pp) beat 4+ (+5.2 pp); model-generated
   skills lost −1.3 pp.
3. **Deterministic enforcement is real; prose is advisory.** Hooks, permissions,
   and scripts cost zero prompt tokens and cannot be talked out of a block. A
   verification gate raised a weaker model from 0/3 to 3/3 at 2.05× input in our
   tests; it added nothing on the strong model.
4. **Adoption is driven by process, confidence, and invisible cost.** METR found
   developers felt 20% faster while being 19% slower. Token costs are hidden by
   subscriptions and caching. Popularity is not efficacy evidence.

The real values, separated by evidence:

| Value | Status | Counterfactual that may capture it cheaper |
|---|---|---|
| Domain knowledge absent from pretraining | Real, measured | One compact `SKILL.md` loaded on demand |
| Weak-model verification | Real, measured | A short checklist plus a deterministic gate |
| Destructive-command and secret blocking | Real when enforced | Native hooks/permissions, 0 tokens |
| Non-inferable repo landmines and commands | Real, small | A 10–30 line project file |
| Better one-shot code on strong models | Perceived/refuted | Bare strong model with a clear prompt |
| Team review time, variance, onboarding | Plausible, unproven | Small diffs plus a review packet |
| Design quality | Task-specific | `DESIGN.md` plus a static checker |
| Rare catastrophic prevention | Real only if mechanical | Sandbox/permissions, not Markdown |

## 2. What the proposals get right

Both proposals converge on the same architecture:

- **Kernel/router** — small, always on, classifies risk and decides whether to
  load anything.
- **Project oracle** — discovers the repo's stack, commands, conventions,
  contracts, and landmines; retrieves selectively; keeps provenance.
- **Micro-skills** — compact, loaded 1–3 at a time, only when they change the
  outcome.
- **Deterministic enforcement** — hooks, permissions, scripts; zero prompt tokens.
- **Verification** — a manifest of checks, evidence, and a gate before "done".
- **Memory** — short state and decisions, with supersession and a trust hierarchy.

The strongest principles:

- **Complete in coverage, not in loading.** The package can handle the whole
  lifecycle without loading the whole lifecycle.
- **Delta-only.** Do not teach generic software engineering the model already
  knows; teach only what it misses or cannot infer.
- **Proportional ceremony.** A one-line fix gets no plan, no ADR, no review, no
  subagent. Auth, money, migrations, and contracts get rigor.
- **If a machine can prove it, script it. If it needs judgment, use the model. If
  it is irreversible, require authorization.**
- **Short project contract.** 10–30 lines of real landmines and commands beat a
  200-line generic guide.
- **Measure cost per accepted task**, not tokens alone.

## 3. Where the proposals overreach

- **A full "Agent Development OS" is too large for one maintainer and drifts into
  a framework**, which the project explicitly rejects. Six components, four
  adapters, an oracle, a policy engine, and an evaluation suite is a product
  roadmap, not a first release.
- **The project oracle can become a code-graph product.** A deterministic project
  profile (stack, commands, modules, contracts, landmines) is enough; a full
  dependency graph is a separate project.
- **Enforcement is harness-specific and not a security boundary by itself.** An
  in-process plugin can be bypassed by another tool route; without OS sandbox or
  native permissions, it reduces risk, not guarantees it.
- **Memory/ADRs are overrated.** Our continuity test found supersession was
  bookkeeping with no downstream effect. Keep memory short and subordinate to
  code and contracts.
- **Design is task-specific.** Our blind matrix had kit 3/5, UIPRO 1/5, Impeccable
  1/5, with no baseline arm. Do not impose one aesthetic; ship a contract plus a
  static checker.
- **The proposals underweight the minimal counterfactual.** The correct comparison
  is not "bare model"; it is "bare model + 25-line project file + native
  permissions + a one-page checklist". The new package must beat that, not the
  bare model.

## 4. Verdict: re-architect, do not rewrite

The current content is reusable. The default behavior is what failed:

- 11 skills as the core, mandatory task/verify/review steps, ADRs for small
  changes, and a prompt-only trigger produced cost without measured outcome gain.
- The router and instructions were ignored when the model was not told to use them.
- The verification gate and the security checklist are the parts with measurable
  value; they should become the kernel, not two skills among eleven.

**New shape:** a single package with five layers:

```text
agent-kit
  kernel        small always-on router + guardrails + execution levels
  project       deterministic profile + short contract (commands, landmines)
  micro-skills  6-8 compact, delta-only procedures, loaded 1-3 at a time
  enforcement   native hooks/permissions + scripts (verify, review, diff size)
  delivery      evidence, changelog, runbook, handoff (optional)
```

### Kernel

≤700–1,000 tokens cold start. Contains:

- four execution levels: 0 query, 1 small change, 2 normal feature, 3 critical;
- six guardrails: auth fail-closed, input allowlists, idempotent money, no
  secrets, one regression test, evidence per criterion;
- skill budget: at most 1–3 micro-skills per task, no mandatory ceremony;
- stop conditions and the "do not widen scope" rule.

### Project profile and contract

`agent-kit scan` writes `.agent-kit/project.json` and a short `PROJECT.md`:

- stack, package manager, exact test/build/lint commands with flags;
- modules and entry points;
- API specs, schemas, migrations, design tokens;
- non-inferable rules, historical landmines, deprecated paths;
- trust hierarchy: code/contracts > project profile > memory > inference.

No code graph, no full-repo index, no network.

### Micro-skills (6–8, delta-only)

| Skill | When | Depth |
|---|---|---|
| `ak-plan` | ambiguous or level 2+ | 2–3 questions, acceptance criteria |
| `ak-build` | implementation, refactor, bug | smallest diff, behavior-first test |
| `ak-secure` | auth, inputs, money, uploads, secrets | compact checklist + exploit cases |
| `ak-data` | schema, migration, backfill | invariants, rollback, data safety |
| `ak-api` | public or consumed API | contract, errors, pagination, idempotency |
| `ak-review` | level 2+ diff | spec conformance + quality, diff only |
| `ak-design` | UI work, optional | direction + static a11y/layout checks |
| `ak-deliver` | release/handoff | changelog, runbook, rollback, evidence |

`ak-backend`, `ak-docs`, and the generic `ak-task`/`ak-implement`/`ak-verify`
become references or are absorbed by the kernel and the skills above.

### Enforcement and verification

- `agent-kit verify` runs a manifest (test, build, lint, typecheck, acceptance,
  security) and writes digest-only evidence; a pre-commit hook blocks red or stale
  evidence.
- OpenCode adapter: `tool.execute.before` and permissions for destructive
  commands, secrets, and out-of-workspace paths; subagent rules in config because
  plugin hooks may miss task subagents.
- Claude Code adapter: PreToolUse hooks and permissions.deny; exit 2.
- Adaptive: level 1 runs the focused test; level 2 runs the manifest; level 3 adds
  security/exploit checks and human approval where available.
- False blocks are bugs: every block has a waiver and an audit line.

### Delivery

Optional packet: changed files with hashes, checks run, decisions, risks, known
limitations, and rollback. No claims beyond the evidence.

## 5. Lifecycle coverage

| Stage | Component | Level | Cost control |
|---|---|---|---|
| Conception/requirements | `ak-plan` | 2+ | 2–3 questions; no formal spec for small work |
| Repo analysis | `scan` + profile | any | deterministic, short output |
| Design/UX | `ak-design` + `DESIGN.md` + static checker | UI only | optional, no imposed aesthetic |
| Architecture | kernel + profile + ADR only for durable choices | 2+ | no generic architecture |
| Implementation | `ak-build` | 0–2 | 1 skill max; smallest diff |
| Backend/API/Data | `ak-api`, `ak-data` | when touched | delta skills, contracts |
| Security | `ak-secure` + hooks/scripts | 3 | deterministic first, checklist second |
| Testing | `verify` manifest | adaptive | focused tests first, full at close |
| Review | `ak-review` | 2+ | diff only; no full-tree review for small |
| Refactor | `ak-build` | 2+ | characterization tests, one step at a time |
| Delivery | `ak-deliver` + evidence | at close | optional packet |

## 6. Budget and success metrics

Targets, not facts:

- cold start ≤700–1,000 tokens;
- 1–3 micro-skills per task, each ≤2,000 tokens;
- level 0–1 overhead ≤1.2×; level 2 ≤1.5×; level 3 ≤2×;
- scripts outside the context; only failures enter the prompt;
- no subagents by default.

Metrics:

- **false-done rate** on hidden acceptance;
- **cost per accepted task** (tokens + human time + rework);
- **review time and rework** in a human study;
- **escaped defects** after merge;
- **false-block rate**;
- **retention** after novelty.

## 7. First milestone

Build only the kernel, the project profile, the verification gate, the OpenCode
hook, and two micro-skills (`ak-build`, `ak-secure`). Test four arms:

1. bare strong model;
2. bare + 25-line project file + native hooks + one-page checklist (the real
   counterfactual);
3. kernel + gate + two micro-skills;
4. full package.

Tasks: 6 medium, multi-file, with hidden acceptance and one security exploit set;
3 repetitions; strong and weak models.

Success gate: the kernel must beat arm 2 on false-done or cost per accepted task
by a pre-registered margin, at ≤1.5× cost, with no false blocks. If it does not,
stop and keep the package as an optional library.

## 8. Risks and non-goals

- Do not become a framework, harness, or code-graph engine.
- Do not ship a policy engine without a sandbox; call it risk reduction.
- Do not impose design taste or architecture.
- Do not let memory override code.
- Do not add ceremonies without a measured failure they prevent.
- Do not claim quality or savings without a recorded comparison.

## 9. Decision

Re-architect the package around the kernel, project profile, enforcement, and
6–8 micro-skills. Keep the existing content as references where it is still
useful. Build the first milestone before writing more skills.

The differentiator is not "more skills". It is **knowing when not to use one**,
plus a deterministic gate that proves the result.

## 10. Addendum — two audiences: experienced and beginner

**New requirement:** the same package must serve an experienced developer and a
beginner/aspiring developer. It must identify the level, route more explanation
and stronger guardrails to the beginner, and fade the scaffolding as the beginner
learns.

This is compatible with the research, but only if the teaching is **just in time,
task-bound, and short**. The ETH Zurich result warns against long upfront context;
the onboarding hypothesis says beginners benefit from vocabulary and checklists,
but the effect decays with familiarity.

### 10.1 Learner profile

`.agent-kit/profile.json`:

```json
{
  "default": "auto",
  "experience": {
    "requirements": "beginner",
    "design": "beginner",
    "architecture": "intermediate",
    "testing": "beginner",
    "security": "beginner",
    "data": "intermediate",
    "api": "intermediate",
    "review": "beginner",
    "delivery": "beginner"
  },
  "explain": "auto",
  "language": "pt-BR"
}
```

- Per-domain, not a single label: a junior in testing can be senior in JavaScript.
- `init` asks at most five quick questions, or infers from the repo and the first
  task; the user can override at any time.
- The agent may ask one calibration question when the level is ambiguous, but must
  not interrogate on every task.

### 10.2 Teaching policy (kernel)

Three explain levels:

- **0 — concise:** findings, decisions, evidence. Default for experienced users.
- **1 — brief why:** one to three sentences of rationale plus one pitfall. Default
  for a beginner in the domain.
- **2 — walkthrough:** why, one small example, one pitfall, one next step. Used
  for a new concept, a risky change, or an explicit "teach me".

Rules:

- Explain the **why**, not syntax the model can look up.
- Tie the explanation to the current file, diff, or failure.
- One example and one pitfall, not a tutorial.
- Never block delivery for a lesson; teach before a risky decision, after a
  failure, or at the end.
- At the end, a three-bullet summary: what changed, why, what to watch.
- The user can say "skip" or "more"; the profile updates.

### 10.3 Beginner guardrails

Stronger mechanical defaults, not more prose:

- destructive commands require confirmation; secrets and out-of-workspace paths
  are denied;
- behavior changes require a test; the verification gate runs before "done";
- diffs above a threshold trigger a warning and a split suggestion;
- every block explains the reason and the safe alternative.

The block becomes a lesson: "I did not run this because it deletes untracked
files, including `.env`; here is the scoped alternative."

### 10.4 Learning memory and fade

`LEARNING.md` records concepts encountered, the task where they were used, and a
short evidence line. Examples: acceptance criteria, idempotency, owner-scoped
access, migration rollback, cursor pagination.

- After two or three successful uses, the explanation for that concept drops from
  level 2 to 1, then to 0.
- The user can pin a concept ("always explain migrations").
- No gamification, no scores, no labels shown to others.

### 10.5 Micro-skills and lifecycle

The six to eight micro-skills stay the same. Teaching is a kernel policy, not a
new skill; a deep-dive lesson is an optional `ak-learn` request, not a default
load. Each lifecycle skill gains an "explain" hook:

| Stage | Beginner lesson |
|---|---|
| Requirements | what makes a testable acceptance criterion; hidden edge cases |
| Design | hierarchy, states, contrast, keyboard access |
| Architecture | boundaries and dependency direction; when not to abstract |
| Implementation | smallest diff, test-first, error handling |
| Data | schema, migration, rollback, backfill |
| API | contract, errors, pagination, idempotency |
| Security | authn/authz, allowlists, secrets, uploads |
| Review | what to look for in a diff; why small diffs matter |
| Delivery | changelog, runbook, rollback, evidence |

### 10.6 Metrics and validation

Beginner value needs its own metrics:

- time to first accepted task;
- repeated mistakes on the same concept;
- review comments about basics;
- ability to explain the change (short self-report or quiz);
- time to an independent task;
- retention after four weeks.

The counterfactual is **bare model + written guide**, then **package concise**,
then **package guided**. The guided arm must show a learning gain, not just more
text. Target overhead: +10–20% over concise, not 2×.

### 10.7 Risks

- **Patronizing:** per-domain levels, override, and fade.
- **Bloat:** short, task-bound lessons; no curriculum upfront.
- **False mastery:** evidence-based fade, not time-based.
- **Beginner accepting wrong code:** teach verification, not trust; the gate and
  the three-bullet summary are part of the lesson.
- **Human validation:** the mechanism can be built now, but the learning claim
  needs a small study with real beginners.

### 10.8 Milestone 1 update

Include the learner profile and a minimal explain policy (levels 0–1) in the first
milestone. Do not build the full learning system yet. Validate the mechanism with
one beginner and one experienced developer on the same task; measure time,
questions, and ability to explain the change.
