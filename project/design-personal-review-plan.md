# Personal design review — plan

**Status:** planned, not executed. The user will evaluate `ak-design`,
Impeccable, and UIPRO personally after the automated phase is stable.
**Purpose:** human quality judgment, blind to the arm, using the same prompt for
all three.

## Why this exists

Automated checks verify that a page exists and contains the requested sections.
They cannot judge taste, hierarchy, originality, or whether the result feels like
the product. The personal review is the authoritative quality gate; the automated
metrics explain cost and stability.

## Timing

Run this **after**:

1. the lite-rule decision (currently the full `ak-design` path looks cheaper and
   more stable than skipping it);
2. blind scoring of the 15 `ui-settings` outputs;
3. a second, richer automated task (dashboard or landing page) with 3 repetitions.

I will signal when the automated phase is stable. Do not run the personal review
before that unless the user asks.

## Arms

| Arm | Setup |
|---|---|
| `ak-design` | agent-kit installed, full design path (no lite skip) |
| Impeccable | `competitors/profiles/impeccable` |
| UIPRO | `competitors/profiles/uipro` |
| Optional control | pure system, hidden from the user until unblinding |

The user asked for the three design arms. A hidden pure control is optional; it
helps show whether any design skill beats the model's default.

## Same prompt, different activation

The **user-facing prompt is identical** for all arms. Tool activation lives in
each arm's config-level instruction, not in the prompt:

```text
Use the installed design skill for this task.
```

- `ak-design`: the kit's router/skill is installed; the instruction points to it.
- Impeccable: the isolated config contains the skill; the same instruction.
- UIPRO: the isolated config contains the skill; the same instruction.

No arm gets a different task wording. Same model, runtime, timeout, fresh
workspace, no host skills. One run per arm and task for the personal review;
statistical repetitions remain part of the automated phase.

## Proposed tasks

1. **Landing page — Ledger**
   > Build a landing page for Ledger, an open-source personal finance CLI for
   > developers. Explain what it does, show a short code sample, and make the
   > install command the clear call to action.

2. **Dashboard — Support inbox**
   > Build a support inbox dashboard for a small SaaS. It needs a conversation
   > list, filters, status, and a detail pane with a reply box.

The settings task already covered a bounded operational surface. These two add
visual/brand judgment and information density. The user can replace or add a
prompt; the same prompt must be used for all arms.

## Deliverables

- Per arm and task: a self-contained HTML file and `DESIGN.md`.
- A gallery `review/index.html` with blind labels (Case A/B/C), iframes, and a
  desktop/mobile viewport toggle.
- Screenshots at 1440 and 390 if a browser is available; otherwise the gallery
  opens the real HTML files.
- A scoring sheet using `project/design-pilot-rubric.md`; mapping kept separately
  and revealed only after all scores are recorded.

## Evaluation

The user scores each case 0–5 on:

- product fit and hierarchy;
- originality;
- typography, color, spacing;
- states and interaction;
- accessibility and responsive behavior;
- implementation quality.

Plus a one-line comment and an overall preference. The user's review is the
primary quality gate. A public claim still needs a second reviewer or must be
labeled single-reviewer.

## Gate

- If `ak-design` is not competitive on the user's rubric, do not claim design
  superiority; iterate or reposition.
- If it is competitive and cheaper, the design claim has support.
- If the premium tools win clearly, record that and adjust the product promise.

## Open questions

1. Approve the two proposed prompts, or provide your own?
2. Include pure as a hidden control?
3. One task or both tasks before the personal review?
4. After the automated phase, should I generate the gallery and hand it to you
   with the mapping sealed?
