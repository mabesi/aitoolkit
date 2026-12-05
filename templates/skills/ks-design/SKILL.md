---
name: ks-design
description: "Design or refactor a user interface with a deliberate visual direction. Use when creating a page, screen, dashboard, form, or component set, or when a UI looks generic or broken."
license: MIT
---

# ks-design

Design around the product and task, then prove it renders and works.

## When to use

- A new page, screen, dashboard, form, settings surface, or component set.
- A redesign, or a UI that looks generic, cluttered, or inconsistent.
- A visual change that affects hierarchy, navigation, or interaction.

Skip for backend-only work or a copy change with no visual effect.

## Fast path (bounded UI)

When the task names the files, sections, or a stop condition, follow it exactly:

- use exactly the named sections and files; do not add the full contract;
- run a one-line brief (user, outcome, first screen); never skip it;
- pick one direction and state why in one line;
- write each file once; do not iterate on polish;
- run only the checks the task names; no browser or screenshots unless asked;
- aim for 8 tool calls; past 12, stop and report what is missing.

Done when the named files and sections exist and the named checks pass. Final
answer: 3–5 lines.

## 1. Minimal brief (always)

Ask before layout; 3–5 lines: product, role, context, opening intent, why they open
it, first screen, secondary actions, navigation (label, destination, what it is
not), session, tone.

If one-shot, state assumptions and proceed.

## 2. Choose the opening model

Pick one or more: dashboard, direct tool/workspace, catalog, feed, inbox, landing,
map, player. Segment is context, not the model. Use the seven layers in
`references/app-models.md` when unsure.

## 3. Read or create DESIGN.md

Read `DESIGN.md` if present; load only the sections needed. If absent, create it from
`references/design-contract.md` before editing UI.

Required: Product, Mode, Direction, Tokens, Components, Platform, States. If the task
names another set, use it and add nothing.

## 4. Choose a direction

- Read `references/visual-directions.md`; name one of its 20 styles, one palette, one
  layout. A recolor or default cream/paper is not a direction.
- Unbounded or asked: propose two or three directions. Otherwise choose one and state
  why in one line. Do not name a preset.
- **Refinement:** preserve identity, behavior, and copy; change only the scope.

## 5. Implement in order

1. Tokens: color roles, type scale, spacing, radius, shadow, motion.
2. Layout and hierarchy.
3. Components and states: empty, loading, error, success, partial.
4. Platform behavior.
5. Accessibility floor.

Before the first screen, load `references/first-screen.md`: model-first layout,
navigation, filters, scrollers, and platform notes.

## 6. Validate

- **Static:** contrast, hierarchy, spacing, states, consistency with `DESIGN.md`,
  `file:line`.
- **Functional:** forms submit, buttons act, validation and error paths work,
  keyboard navigation works.
- **Rendered:** only when the task asks and a capture tool exists. Otherwise mark it
  out of scope or `UNVERIFIED` and stop.

Never add rendered validation the task did not ask for. When the task asks for
visual proof and a tool exists, do not declare done from static review alone.

## Rules

- Clichés are a floor, not a generator: no gratuitous gradients, purposeless
  glassmorphism, identical card grids, emoji as icons, or flat type hierarchy.
- Accessibility: 4.5:1 text contrast, visible focus, labels, target size, reduced
  motion.
- Real content over lorem ipsum; cover long, empty, and error states.
- No dependency for an effect CSS can do; no restyling outside the requested
  surface.
- A beautiful form that does not submit is a failure.

## Output

Mode and direction with rationale, `DESIGN.md` changes, files changed, validation
evidence including `UNVERIFIED`. Bounded task: 3–5 lines, no essay.

## Exit criteria

- Direction stated and fits the product; tokens and components match `DESIGN.md`.
- Bounded task: named files and sections exist and named checks pass.
- Critical flows work; the accessibility floor is met.
- Rendered validation performed or explicitly `UNVERIFIED`.
