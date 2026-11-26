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

The **user-facing prompt is identical** for all arms: the original prompt plus
the shared wrapper in `project/design-personal-review-prompts.md`. Tool activation
lives in each arm's config or in that shared wrapper ("use the design skill
available in this environment"), never in an arm-specific sentence.

### Activation measured (2026-11-26)

The generic wrapper alone did **not** activate Impeccable or UIPRO on the first
gas-depot run: both produced a page with `skillCalls: []`. Only kit-full loaded
`ak-design`. A tool comparison without activation would be model-only.

The valid protocol therefore adds one arm setup line before the product brief:

```text
Invoke the skill tool with id "<skill-id>" before writing.
```

| Arm | Skill id |
|---|---|
| ak-design | `ak-design` |
| Impeccable | `impeccable` |
| UIPRO | `ui-ux-pro-max` |

The product brief and the shared wrapper remain identical. Only the tool
invocation differs, which is part of using the tool, not part of the design ask.

### Measured cost and time (task 1, gas depot)

| Arm | Input | Output | Tools | Duration |
|---|---:|---:|---:|---:|
| Kit-full | 134,907 | 37,253 | 18 | 16.3 min |
| Impeccable | 252,046 | 52,295 | 93 | 26.9 min |
| UIPRO | 191,745 | 64,248 | 64 | 22.3 min |

The prompts are much larger than the settings pilot. Five tasks × three arms is
projected at **5–6 hours**. Run one task at a time and review the gallery before
committing to the next; do not treat the full 15-case batch as a single sitting. Same model, runtime, timeout, fresh
workspace, no host skills. One run per arm and task for the personal review;
statistical repetitions remain part of the automated phase.

## Prompt intake — five user prompts

The maintainer provided five prompts on 2026-11-25. They are preserved verbatim
in `project/design-personal-review-prompts.md`, with a shared test wrapper that is
identical for every arm. The wrapper bounds the deliverable and constraints
without dictating the visual design.

Do **not** name a tool in the prompt. Activation stays in the arm config or the
shared wrapper ("use the design skill available in this environment").

The personal review is **5 tasks × 3 arms = 15 cases**. One run per arm and task
for the gallery; the automated phase keeps its repetitions. If a case is
obviously broken, regenerate that case and record it.

Coverage actually provided:

| Slot | Type | Surface | Status |
|---|---|---|---|
| 1 | Operational app | Gas depot order lifecycle | received |
| 2 | Corporate site | Bank correspondent, branches and partner companies | received |
| 3 | Map app | Geofenced classifieds, tiers, search/filter | received |
| 4 | Marketplace | Crypto services checkout | received |
| 5 | Luxury e-commerce | Women's store, one responsive site | received |

The intake sheet is `project/design-personal-review-prompts.md`.

## Next round — aligned brief and interview

The first round used generic one-shot prompts. The user's feedback exposed two
gaps: the primary role/task was ambiguous (gas depot vs customer; bank simulator
vs institutional copy), and all arms defaulted to similar text-heavy layouts.

Round 2 changes the protocol:

1. The `ak-design` arm runs a short interview (3–5 questions) to establish the
   primary user, primary task, first screen, secondary actions, and tone.
2. The answers become a shared brief, identical for all arms, so the comparison
   remains fair.
3. Use the user's clarifications:
   - **Gas:** depot staff app; first screen is the order queue; status filters;
     approve/dispatch; less text.
   - **Bank:** first screen is the loan simulator; current loans and branch
     locator are secondary.
   - **Classifieds:** compact list for scanning; detail on selection; filters
     visible or scrollable with an affordance.
   - **Crypto:** marketplace/services first; distinct palette; less text.
   - **Luxury:** tabs; product-first; high-end.
4. Start with **gas and bank** (2 tasks × 3 arms) and a 320/390 overflow check.
5. If the kit improves, repeat the full five tasks; if not, iterate before any
   design claim.

Pattern choice (wrap vs horizontal scroll) is the brief's call. The test checks
that the chosen pattern is discoverable and that labels are not clipped; it does
not ban horizontal scrolling.

The first screen is tested against the outcome that made the user open the app:
simulate a loan, order gas, scan a document, see the inbox, choose a food type,
upload or edit a video. The layout follows that goal; compact rows, cards, map,
grid, and editor canvas are options, not defaults. The kit asks; if it must decide
without the developer, it states why the choice fits.

## Deliverables

- Per arm and task: the self-contained HTML file(s) named in the prompt. No
  `DESIGN.md` is required for the personal review; the task is the interface.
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
