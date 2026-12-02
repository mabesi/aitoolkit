# Design

`atk-design` produces interfaces with a deliberate direction, then checks that they
render and work.

## Process

1. **Run the minimal brief (always):** 3–5 lines for product, primary user/role,
   outcome, first screen, secondary actions, navigation map, session length, and
   tone. For each tab or shortcut, name its label, destination, and what it is
   not. Ask if unclear; if the task is one-shot, state the assumptions and
   proceed. The fast path runs a one-line version; it is never skipped.
2. **Choose the opening model and navigation:** what appears first, and how the
   user reaches the other areas.
3. **Read or create `DESIGN.md`:** only the sections the task needs.
4. **Choose a direction:** two or three concrete options for a new surface or
   redesign, with a rationale; preserve identity for a refinement.
5. **Implement in order:** tokens, layout, components and states, platform,
   accessibility.
6. **Validate:** static, functional, and rendered where a capture tool exists.

## Opening intent and model

Do not classify the product as a binary “commercial or utility”. Ask why the user
opens it, then choose one or more opening models:

| Model | First element | Fits |
|---|---|---|
| Dashboard | Status summary and frequent actions | Banking, management, health, productivity |
| Direct tool / workspace | The tool, file, or open project | Calculator, converter, scanner, editor |
| Catalog | Search, categories, items | E-commerce, marketplace, library, menu |
| Feed | Recommended content | Social, news, streaming |
| Inbox | Conversations or a work queue | Messaging, support, notifications, operations |
| Landing | Identity, offer, primary action | Event, portfolio, campaign, institutional page |
| Map-first | Map plus search | Navigation, geolocation, delivery, local discovery |
| Player / immersive | Media and essential controls | Video, music, podcast, audiobook, 3D |

Segment and brand are context, not the model. A bank can open on a dashboard, a
bakery on a catalog, a PDF converter on the tool, and a conference on a landing
page. A product can combine models: a dashboard home, a catalog for products, and
an inbox for support. The opening model is the one that serves the first repeated
task.

The decision layers and category map are lazily loaded from
`templates/skills/atk-design/references/app-models.md`.

When the brief does not specify otherwise, the default follows the model. Task
models split in two:

- **Single-purpose utility:** one action, no header, no pricing or plans unless
  the brief asks, secondary functions minimal or absent. A scanner opens the
  camera; a converter opens “carregar imagem”. A tool noun defaults here unless
  the brief says product or service.
- **Multi-function task:** the most-used action comes first, but a header with
  logo, name, menu, settings, or help is allowed; secondary functions stay
  subordinate.

Landing, campaign, event, and institutional pages open on the message: the
headline, slogan, explanation, and story are the content, not a page head to
remove. The brief may override either default.

## Navigation

Home is a destination; navigation is the mechanism for reaching the other
destinations. Use three to five global destinations in a bottom bar, tabs for
related views, a sidebar or drawer for many areas on larger screens, a hub for
independent tasks, a stepper for sequential flows, and search as navigation for
large catalogs. Do not hide essential functions behind gestures or put every
action in the global navigation.

## Visual identity

Structure and identity are independent. Two products can share the same opening
model and look nothing alike; two products can share a palette and still need
different composition. A recolor is not a new direction.

Choose five dimensions explicitly:

1. Palette
2. Layout
3. Components
4. Typography
5. Imagery and motion

The reference library offers twenty style families: corporate classic, corporate
premium, technological, friendly commercial, minimalist, editorial, promotional,
financial/data terminal, fitness, wellness, gamified, futuristic, vintage,
brutalist, glassmorphism, neumorphism, flat, 3D/claymorphism, skeuomorphism, and
native platform/design system. It also lists twelve palette families and
twenty-six layout compositions.

Combine them independently. A corporate classic and a futuristic dashboard must
differ in type, components, imagery, and composition, not only in hue. Name one
identity, one palette structure, and one layout composition; a recolor or a
default cream/paper surface is not a direction. The detailed library is lazily
loaded from `templates/skills/atk-design/references/visual-directions.md`.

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
`templates/skills/atk-design/references/design-contract.md` and is not part of the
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

- **Static:** `file:line` findings against `DESIGN.md`; the primary action must
  precede secondary functions and copy; overlays over a map or editor must keep
  enough context visible.
- **Functional:** forms submit, validation works, error paths work, keyboard works.
- **Rendered:** capture at shipping sizes. Without a capture tool, mark visual
  validation `UNVERIFIED`.

A beautiful form that does not submit is not done.

## Limits

Browser automation and screenshot comparison are planned plugins, not part of the
core. The core skill states the validation requirement and marks what it could not
check.
