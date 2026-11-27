---
name: ak-design
description: "Design or refactor a user interface with a deliberate visual direction. Use when creating a page, screen, dashboard, form, or component set, or when a UI looks generic or broken."
license: MIT
---

# ak-design

Design the interface around the product and the task, then prove it renders and
works.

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
- run only the checks the task names; do not open a browser or capture screenshots
  unless asked;
- aim for 8 tool calls; if you pass 12, stop and report what is missing.

A bounded task is done when the named files and sections exist and the named checks
pass. Keep the final answer to 3–5 lines.

## 1. Minimal brief (always)

Ask before layout; 3–5 lines:

- Product, role, context, opening intent.
- Why they open it.
- First screen, secondary actions, navigation (each tab/shortcut: label,
  destination, what it is not), session, tone.

If one-shot, state assumptions and proceed.

## 2. Choose the opening model

Pick one or more: dashboard, direct tool, workspace, catalog, feed, inbox,
landing, map. Segment is context, not the model; products can combine them. Ask
the five questions in `references/app-models.md` when unsure.

## 3. Read or create DESIGN.md

Read `DESIGN.md` if present; load only the sections needed. If absent, create it
from `references/design-contract.md` before editing UI.

Required: Product, Mode, Direction, Tokens, Components, Platform, States. If the
task names another set, use it and add nothing.

## 4. Choose a direction

- Read `references/visual-directions.md`; name one identity, one palette, one
  layout. A recolor or default cream/paper is not a direction.
- Identities: corporate classic, premium, technological, minimalist, friendly,
  promotional, editorial, organic, vintage, futuristic, playful 3D, brutalist.
- Unbounded or asked: propose two or three directions. Otherwise choose one and
  state why in one line. Do not name a preset.
- **Refinement:** preserve identity, behavior, and copy; change only the scope.

A direction covers type, color, spacing, surfaces, motion, not clichés.

## 5. Implement in order

1. Tokens: color roles, type scale, spacing, radius, shadow, motion.
2. Layout and hierarchy.
3. Components and states: empty, loading, error, success, partial.
4. Platform behavior.
5. Accessibility floor.

## First screen and layout

- By model: one-task action-first; multi-function tasks main action first,
  header ok; campaigns message-first. Brief overrides.
- First element follows the model: catalog→search, feed→content, inbox→
  conversations, map→map, tool→tool; no gate before it. Brand leads only on
  landing.
- Pick the layout for the goal (rows, cards, map, grid); no default. Validate with
  the dev, else justify.
- Filters/tabs wrap or scroll per the brief; keep compact, show affordance, keep
  labels. Check 320.
- Derive palette/type/shape from the product; generic fails.

## 6. Platform notes

- **Web:** breakpoints, keyboard order, real viewports, no unintended page
  scroll; contained scroll is allowed.
- **Desktop:** information density, shortcuts, stable panels, native feel.
- **Mobile:** 44px targets, thumb reach, one-handed navigation, safe areas,
  orientation.

## 7. Validate

- **Static:** contrast, hierarchy, spacing, states, consistency with `DESIGN.md`,
  with `file:line` findings.
- **Horizontal scroll:** every scroller has a visible cue at 320; wrap it or add
  a mask/arrow.
- **Functional:** forms submit, buttons act, validation and error paths work,
  keyboard navigation works.
- **Rendered:** only when the task asks for it and a capture tool is available.
  If the task forbids a browser or no tool exists, mark it out of scope or
  `UNVERIFIED` and stop.

Never add rendered validation the task did not ask for. When the task asks for
visual proof and a capture tool exists, do not declare done from static review
alone.

## Rules

- Banned clichés are a floor, not a generator: no gratuitous purple/blue
  gradients, glassmorphism without purpose, identical card grids, emoji as icons,
  or fonts with no hierarchy.
- Accessibility: 4.5:1 text contrast, visible focus, labels, target size, reduced
  motion.
- Prefer real content over lorem ipsum; include long, empty, and error states.
- Do not add a dependency for a visual effect CSS can do.
- Do not restyle outside the requested surface.

## Output

- Mode and direction, with the rationale.
- `DESIGN.md` changes.
- Files changed.
- Validation evidence, including anything `UNVERIFIED`.
- For a bounded task, 3–5 lines: files, checks, and gaps. No design essay.

## Exit criteria

- The direction is stated and fits the product.
- Bounded task: the named files and sections exist and the named checks pass.
- Tokens and components are consistent with `DESIGN.md`.
- Critical flows work, not just render.
- The accessibility floor is met.
- Rendered validation was performed or explicitly marked `UNVERIFIED`.

## Anti-patterns

- Choosing an aesthetic before understanding the task.
- Shipping a beautiful form that does not submit.
