# Design

`ak-design` produces interfaces with a deliberate direction, then checks that they
render and work.

## Process

1. **Run the minimal brief (always):** 3–5 lines for product, primary user/role,
   outcome, first screen, secondary actions, navigation map, session length, and
   tone. Ask if unclear; if the task is one-shot, state the assumptions and
   proceed. The fast path runs a one-line version; it is never skipped.
2. **Choose a surface mode:** Persuade, Operate, Read, or Experience.
3. **Read or create `DESIGN.md`:** only the sections the task needs.
4. **Choose a direction:** two or three concrete options for a new surface or
   redesign, with a rationale; preserve identity for a refinement.
5. **Implement in order:** tokens, layout, components and states, platform,
   accessibility.
6. **Validate:** static, functional, and rendered where a capture tool exists.

## Commercial or direct utility

The first screen depends on what the product is for:

- **Commercial:** the company, logo, name, slogan, contact, and trust signals
  are legitimate. They support the main task; they do not replace it.
- **Direct utility:** a converter, calculator, scanner, or similar tool opens on
  the tool itself. No hero, slogan, welcome screen, or “open calculator” button.
  The user came to convert or calculate now.

Both still start with the minimal brief. The difference is what belongs on the
first screen, not whether discovery happens.

## `DESIGN.md`

Required sections:

- Product
- Mode
- Direction
- Tokens
- Components
- Platform
- States

The detailed template is lazy-loaded from
`templates/skills/ak-design/references/design-contract.md` and is not part of the
always-on prefix.

## Direction

A direction includes typography, color roles, spacing rhythm, surface treatment,
and motion intent. It is not a preset name and not a list of forbidden clichés.

Banned clichés are a floor: no gratuitous purple/blue gradients, glassmorphism
without purpose, identical card grids, emoji as icons, or fonts with no hierarchy.

## States

Every core surface defines empty, loading, error, success, and partial states.
Prefer real content over lorem ipsum, including long text.

## Platform

- **Web:** responsive breakpoints, keyboard order, real viewport sizes, no
  unintended page scroll; contained scroll is allowed when the brief chooses it.
- **Desktop:** information density, shortcuts, stable panels, native feel.
- **Mobile:** 44px targets, thumb reach, one-handed navigation, safe areas.

## Accessibility floor

- 4.5:1 text contrast.
- Visible focus.
- Labels for every input.
- Keyboard reaches every action.
- Reduced motion respected.
- Icons have text or accessible names.

## Validation

- **Static:** `file:line` findings against `DESIGN.md`.
- **Functional:** forms submit, validation works, error paths work, keyboard works.
- **Rendered:** capture at shipping sizes. Without a capture tool, mark visual
  validation `UNVERIFIED`.

A beautiful form that does not submit is not done.

## Limits

Browser automation and screenshot comparison are planned plugins, not part of the
core. The core skill states the validation requirement and marks what it could not
check.
