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
- skip product discovery and direction exploration unless the task asks for them;
- pick one direction and state why in one line;
- write each file once; do not iterate on polish;
- run only the checks the task names; do not open a browser or capture screenshots
  unless asked;
- aim for 8 tool calls; if you pass 12, stop and report what is missing.

A bounded task is done when the named files and sections exist and the named checks
pass. Keep the final answer to 3–5 lines.

## 1. Understand the product

Answer briefly before choosing colors:

- What does the product do?
- Who uses it, and in what context?
- What is the single most important task?
- Which information must dominate?
- Is the session seconds, minutes, or hours?
- Should it feel fast, trustworthy, precise, creative, or calm?

If the answer is unknown, ask. Do not invent a brand.

## 2. Choose the surface mode

- **Persuade:** the visitor decides or acts. Landing, marketing, pricing.
- **Operate:** the visitor completes a task. App, dashboard, editor, settings.
- **Read:** the visitor understands. Docs, articles, help.
- **Experience:** the artifact leads. Portfolio, gallery, showcase.

The mode sets ambition. Operate and Read reward restraint; Persuade and
Experience reward a point of view.

## 3. Read or create DESIGN.md

Read the project `DESIGN.md` if it exists, loading only the sections the task
needs. If it does not exist, create it from `references/design-contract.md`
before editing UI.

Required sections: Product, Mode, Direction, Tokens, Components, Platform,
States. If the task names a different set, use exactly that set and do not add
sections.

## 4. Choose a direction

- **New surface or redesign:** propose two or three concrete directions only when
  the task asks for options or the surface is unbounded. Otherwise choose one and
  state why in one line. Do not select a preset by name.
- **Refinement:** preserve the incumbent identity, behavior, and copy. Change
  only what is in scope.

A direction includes typography, color roles, spacing rhythm, surface treatment,
and motion intent. It is not a list of forbidden clichés.

## 5. Implement in order

1. Tokens: color roles, type scale, spacing, radius, shadow, motion.
2. Layout and hierarchy.
3. Components and states: empty, loading, error, success, partial.
4. Platform behavior.
5. Accessibility floor.

## First screen and lists

- Name the primary user and task; ask if ambiguous, or state the assumption.
- Open on the task, not copy; secondary actions stay secondary.
- Lists scan: compact rows; detail on select.
- Filters/tabs wrap or scroll per the brief; if scrolling, show affordance and
  keep labels. Check 320.
- Derive palette/type/shape from the product; generic fails.

## 6. Platform notes

- **Web:** responsive breakpoints, keyboard order, real viewport sizes, no
  horizontal scroll.
- **Desktop:** information density, shortcuts, stable panels, native feel.
- **Mobile:** 44px targets, thumb reach, one-handed navigation, safe areas,
  orientation.

## 7. Validate

- **Static:** contrast, hierarchy, spacing, states, consistency with `DESIGN.md`,
  with `file:line` findings.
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
- Copying a trend with no product reason.
- Shipping a beautiful form that does not submit.
- A design system that exists only in the prompt.
