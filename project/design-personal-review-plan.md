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

## Prompt intake — five user prompts

The maintainer will provide **five prompts**, each for a different design type.
These replace the two examples below and become the tasks for the personal
review.

Each prompt should include:

- the product and what it does;
- the audience and context;
- the surface type (landing, dashboard, settings, mobile, editorial, data, etc.);
- the required content or sections;
- the deliverable file name(s);
- constraints: self-contained, no external assets, responsive at 320 px,
  keyboard/focus, empty/error/loading states;
- what "done" means.

Do **not** name a tool in the prompt. Activation stays in the arm config.
Free-form prompts are fine; I will normalize them into the same structure and
confirm before running.

The personal review is **5 tasks × 3 arms = 15 cases**. One run per arm and task
for the gallery; the automated phase keeps its repetitions. If a case is
obviously broken, regenerate that case and record it.

Suggested coverage, to avoid five versions of the same surface:

| Slot | Suggested type | Surface | Status |
|---|---|---|---|
| 1 | Brand / marketing | Landing page | awaiting prompt |
| 2 | Data-heavy | Dashboard | awaiting prompt |
| 3 | Operational | Settings or form | awaiting prompt |
| 4 | Mobile-first | App screen or flow | awaiting prompt |
| 5 | Editorial / content | Article, docs, or portfolio | awaiting prompt |

The user can choose different types. The intake sheet is
`project/design-personal-review-prompts.md`.

## Deliverables

- Per arm and task: a self-contained HTML file and `DESIGN.md`.
- A gallery `review/index.html` with blind labels (Case A/B/C), iframes, and a
  desktop/mobile viewport toggle.
- Screenshots at 1440 and 390 if a browser is available; otherwise the gallery
  opens the real HTML files.
- A scoring sheet using `project/design-pilot-rubric.md`; mapping kept separately
  and revealed only after all scores are recorded.

## Layperson evaluation

The user is not a designer. Do not ask for technical scores or design vocabulary.
The review captures product-relevant perception:

1. **First impression** — one sentence, before clicking anything.
2. **AI-generated look** — No / Partly / Yes. If partly or yes, what triggers it?
3. **Audience fit** — Does it look right for the product and the people who use
   it? No / Partly / Yes, with one reason.
4. **Intuitiveness** — Can you tell what to do without instructions?
   No / Partly / Yes, and what confused you.
5. **Visual pleasantness** — Dislike / Neutral / Like, with one reason.
6. **Trust to ship** — Would you put this in front of a user?
   No / Partly / Yes.
7. **Overall rank** — 1st, 2nd, 3rd across the blinded cases.

Comments matter more than numbers. The full sheet is
`project/design-personal-review-sheet.md`.

### Why this is valid

Technical design quality and perceived quality are different signals. The user is
the product owner and a target user; their perception of clarity, audience fit,
and "AI look" is directly relevant to whether the kit's design is usable as a
product. The automated rubric remains a separate technical signal; neither one
overrides the other.

### Limits

- One non-expert reviewer is directional, not a benchmark.
- A public quality claim needs 3–5 target users with the same blind protocol, or
  must be labeled single-reviewer.
- Do not show the "AI tells" checklist before the first impression; record it
  first, then inspect.

## Gate

- If `ak-design` is not competitive on the user's perception (rank, audience fit,
  trust), do not claim design superiority; iterate or reposition.
- If it is competitive and cheaper, the design claim has support.
- If the premium tools win clearly, record that and adjust the product promise.

## Open questions

1. Approve the two proposed prompts, or provide your own?
2. Include pure as a hidden control?
3. One task or both tasks before the personal review?
4. After the automated phase, should I generate the gallery and hand it to you
   with the mapping sealed?
