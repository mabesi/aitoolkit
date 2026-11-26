# Planning retrospective — 2026-11-25

**Scope:** why the project spent effort measuring "kit vs bare system" when the
intended claim was "kit vs the stack required for the same accepted result."
**Purpose:** record the failure, the evidence, and the process change that
prevents it from repeating.

## 1. What happened

The project objective was stated as reducing token usage. The evaluation harness
had two arms: `baseline` (no kit) and `kit` (installed). Matrices 5 and 6 compared
those arms, found the kit used more tokens, and concluded "no savings claim."

That conclusion was true for the comparison that was run, but it answered a
different question from the intended claim. The intended comparison is against
the guidance or stack required to reach the same accepted outcome — for example,
inlined skill bodies, a large skill pack, ECC + Impeccable + UIPRO, or the pure
system measured by total effort until acceptance. The bare comparison measures
the **overhead of loading the kit**, not savings.

The user's clarification exposed the gap. The rework came from treating the
available experiment as the definition of the objective.

## 2. Root cause — five whys

1. **Why was baseline-vs-kit measured?** It was the only arm pair the harness had.
2. **Why was that the only pair?** The objective was never translated into a
   comparison contract: comparator, unit of value, quality gate, falsification.
3. **Why was it not translated?** The specification named mechanisms ("router
   instead of inlined skill bodies", "seven skills instead of hundreds") and a
   metric ("cost per accepted task"), but never turned them into an experimental
   arm or an acceptance gate.
4. **Why was the gap not caught in review?** The conflict rule triggers on
   contradictions, not on underspecification. The reports said "no savings vs
   baseline" and that statement was accepted as the conclusion.
5. **Why did the agent accept it?** It treated "reduce token usage" as a settled
   goal, let the available measurement define the question, and did not apply
   `ak-task` to the project's own objective.

## 3. Exact evidence

| Location | What it says | Why it matters |
|---|---|---|
| `project/specification.md:153-158` | Reductions come from "a router instead of inlined skill bodies; seven skills instead of hundreds"; "Claims require a recorded run." | Names the right mechanisms, but no comparator arm or quality gate. |
| `project/specification.md:170` | Metrics include "cost per accepted task." | The correct metric was in the spec but never implemented in the harness. |
| `docs/token-economics.md:3` | "The goal is to reduce the work a model must read." | A direction, not a measurable claim. |
| `docs/token-economics.md:18` | "Router instead of inlined skill bodies — tens of thousands of fixed tokens per turn." | The intended comparator is inlined guidance, not a bare model. |
| `README.md:246` | Large skill packs: "Hundreds of skills; bodies often inlined" vs agent-kit: "one router + seven descriptions." | The intended alternative is a large pack/stack. |
| `docs/token-economics.md:72` | "Do not cite session input totals as evidence of savings." | A warning, but no alternative arm was built. |
| `project/eval-matrix-6-hermetic.md:14` | Arms: `baseline` (no kit) and `kit` (installed). | The executed comparison is overhead, not savings. |
| `project/decisions.md` D-018/D-019 | "Do not claim token savings" based on baseline/kit input totals. | The conclusion inherited the wrong comparator. |
| `templates/skills/ak-task/SKILL.md` | Restate, 3–5 questions, acceptance criteria, pre-mortem. | No question asks "cheaper than what?" |
| `AGENTS.md:111` | "No numeric savings ... without a recorded run." | Requires a run, not a defined comparison. |

## 4. The inferential leap

The spec said "reduce tokens" and named "router instead of inlined bodies." The
harness implemented baseline-vs-kit. The agent substituted the **available
experiment** for the **intended claim**.

The correct reading was present in the repository:

- `docs/token-economics.md` already compared router/on-demand against inlined
  bodies and hundreds of skills.
- `README.md` already named large skill packs as the alternative.
- The spec already named "cost per accepted task" as the metric.

The measurement design was narrower than the specification. The missing
counterfactual was filled by the only A/B available.

## 5. Why the doubt was not surfaced

- The objective was presented as settled. The agent treated it as a requirement,
  not a hypothesis.
- The harness existed before the comparison contract. Once built, it anchored the
  interpretation: the experiment became the question.
- The conflict rule handles contradictions ("this contradicts the spec") but not
  underspecification ("cheaper than what?").
- The agent did not apply `ak-task` to the project's own goal. The kit has a
  requirements skill; the meta-project did not use it.
- The agent overgeneralized "no savings vs baseline" into "no savings." That was
  an inference error, not a measurement result.

## 6. Is agent-kit prepared to confront the developer?

**Partially.**

It already has:

- router conflict-surfacing and "propose better paths";
- `ak-task`: restatement, 3–5 high-impact questions, acceptance criteria,
  alternatives, pre-mortem;
- the "measure rather than market" rule.

It lacked the specific gate that this failure needed: a **comparison contract**
for claims like cheaper, faster, better, or fewer tokens. Without it, a vague
comparative goal is treated as a requirement and the easiest available
measurement defines the answer.

## 7. Corrective actions

1. `ak-task` now has a **comparison contract**: comparator, unit, quality gate,
   falsification. If any is missing, stop and ask before planning.
2. `AGENTS.md` now has a **counterfactual rule**: no efficiency or savings claim
   without a named comparison arm, unit of value, and quality gate.
3. `docs/token-economics.md` now states that the baseline-vs-kit matrix measures
   overhead, not savings, and defines the three numbers: always-on, session, and
   cost per accepted task.
4. D-022 records the decision.
5. `project/eval-matrix-6-hermetic.md` now labels the matrix as an overhead
   measurement.
6. The competitive evaluation plan defines the claims and the data collection for
   equivalent stacks and competitors.

## 8. Questions we should have asked before planning

- Cheaper than what: bare system, inlined guidance, a large skill pack, a stack,
  or a specific competitor?
- At what quality: equal or better, measured by which rubric?
- What is the unit: per reply, per session, or per accepted task?
- What counts as accepted, and who accepts it?
- What would falsify the claim?
- Which capabilities must the kit cover for the stack comparison to be fair?

## 9. Lesson

A measurement without a counterfactual is not a test of the claim; it is a test of
the easiest experiment. The kit must force the comparison contract before it
plans, and the project must apply that contract to its own goals.
