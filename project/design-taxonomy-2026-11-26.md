# Design taxonomy — extracted lessons

**Date:** 2026-11-27
**Source:** `specs/app-design-options.md` (consolidated local reference, not
package content). The earlier `categorias_app.md` and `designs_app.md` are
archived in `specs/archive/` and are no longer the active input.
**Purpose:** capture the durable lessons and how they are encoded, without turning
them into rigid templates.

## Seven layers

The consolidated guide separates decisions that are often confused:

1. Functional category.
2. Session intent.
3. Home architecture.
4. Navigation.
5. Layout.
6. Visual direction.
7. Design system.

A category does not determine a style, and a style does not determine the
architecture. A bank can be minimalist, premium, or brutalist; glassmorphism or
brutalism can be applied to different categories if the task survives.

## Structural lessons

1. **Intent beats segment.** The same industry can open on a dashboard, catalog,
   workspace, feed, inbox, landing page, map, or player.
2. **The category is context, not a template.** A bank usually opens on a
   dashboard; a bakery usually on a catalog; neither is guaranteed.
3. **One app can combine models.** Dashboard home + catalog + inbox is common.
   The opening priority decides the first screen.
4. **Home is not navigation.** A home is a destination; navigation is the
   mechanism for reaching the others. Three to five global destinations are
   usually enough on mobile.
5. **The first repeated task wins.** “Modern, dark, cards” is not a model.
6. **Use the seven layers and twelve intents when unsure.** Execute, consult,
   discover, compare, transact, create, organize, communicate, learn, present,
   play, navigate.
7. **Single-purpose utility is not multi-function task.** A compressor opens on
   the action, without header or plans; a classifieds app keeps its header and
   hierarchy. A tool noun defaults to the single-purpose shape.
8. **Task is not message.** A campaign or event opens on the message; a converter
   opens on the tool.

Encoded in `templates/skills/ak-design/references/app-models.md` and the opening
model step in `ak-design`.

## Visual lessons

1. **Structure and identity are orthogonal.** Same function, different look; same
   palette, different composition.
2. **A recolor is not a new direction.** Ten models that only change the accent
   color are one model with ten tints.
3. **Five dimensions must agree:** palette, layout, components, typography,
   imagery/motion.
4. **Twenty style families are available:** corporate classic, corporate premium,
   technological, friendly commercial, minimalist, editorial, promotional,
   financial/data terminal, fitness, wellness, gamified, futuristic, vintage,
   brutalist, glassmorphism, neumorphism, flat, 3D/claymorphism, skeuomorphism,
   and native platform/design system.
5. **Palettes are structures, not color counts.** Twelve families: mono,
   analogous, complementary, triadic, neutral, pastel, neon, earthy, cool, warm,
   high contrast, duotone. Use roles: primary, on-primary, secondary, accent,
   background, surface, surface variant, text, border, success, warning, error,
   info, disabled.
6. **Layouts are reusable compositions.** The reference lists 25: single column,
   split, bento, modular grid, masonry, cards, editorial grid, sidebar, top
   navigation, bottom navigation, vertical feed, carousels, list, product grid,
   map-first, full-bleed hero, immersive canvas, master–detail, kanban, timeline,
   calendar, wizard, form-first, card stack, tabbed content, and dashboard +
   drill-down.
7. **Style serves the task.** A decorative menu can be expressive; a game HUD or
   trading panel stays functional. Contrast and semantic colors survive the
   style.
8. **Responsive is re-architecture, not shrinking.** Reflow, hide secondary
   metadata, switch master–detail to two screens, adapt grids, collapse sidebars.
9. **Accessibility is part of the direction.** 4.5:1 normal text, 3:1 large text,
   visible focus, labels, 44–48 px targets, reduced motion, status not by color
   alone.

Encoded in `templates/skills/ak-design/references/visual-directions.md` and the
direction step in `ak-design`.

## What changed in the kit

- `ak-design` chooses an opening model from user intent, not a binary
  commercial/utility split.
- `ak-design` separates single-purpose utility, multi-function task, and message.
- `ak-design` requires an explicit visual direction across five dimensions; a
  recolor is rejected.
- The full category map, decision layers, intents, home patterns, navigation,
  output template, 20 styles, 12 palettes, and 26 layouts are lazy references, not
  always-on tokens.
- Always-on size: `ak-design` 1,491 tokens, router 896 tokens.
- Tests: 69/69.

## What is not shown

- No automated test that the model selects the right opening model for every
  category.
- No full 20 styles × 26 layouts matrix, and no visual regression.
- No claim that the references produce better designs; they are a vocabulary and
  a guardrail, not evidence.
- The source document is a local reference input under `specs/`, not package
  content.
