# Design taxonomy — extracted lessons

**Date:** 2026-11-26
**Sources:** `specs/categorias_app.md` and `specs/designs_app.md` (local reference
inputs, not package content).
**Purpose:** capture the durable lessons and how they are encoded, without turning
them into rigid templates.

## Two independent axes

The two documents answer different questions:

- **Structure:** why does the user open the app? This chooses the opening model.
- **Identity:** what does the product look and feel like? This chooses palette,
  layout, components, typography, and imagery.

They must not be collapsed. A PDF converter and a bank can both be “commercial”
or “utility”; the opening model and the visual identity are separate decisions.

## Structural lessons

1. **Intent beats segment.** The same industry can open on a dashboard, catalog,
   workspace, feed, inbox, landing page, or map. Classify by the user's reason to
   open, not by the market label.
2. **The category is context, not a template.** A bank usually opens on a
   dashboard, but not always; a bakery usually opens on a catalog, but not always.
3. **One app can combine models.** Dashboard home + catalog + inbox is common.
   The opening priority decides the first screen.
4. **The first repeated task wins.** A “modern, dark, cards” description is not a
   model. The model is the structure that serves the task the user repeats.
5. **Ask five questions when unsure:** why open, immediate task, equal functions,
   personalized content, final action.

Encoded in `templates/skills/ak-design/references/app-models.md` and the opening
model step in `ak-design`.

## Visual lessons

1. **Structure and identity are orthogonal.** Same function, different look; same
   palette, different composition.
2. **A recolor is not a new direction.** Ten models that only change the accent
   color are one model with ten tints.
3. **Five dimensions must agree:** palette, layout, components, typography,
   imagery/motion.
4. **Twelve identities are enough to start:** corporate classic, corporate
   premium, technological, minimalist, friendly commercial, promotional,
   editorial, organic, vintage, futuristic, playful 3D, brutalist.
5. **Palettes are structures, not color counts:** monochromatic, analogous,
   complementary, triadic, neutral, neon, pastel, earthy. Use roles: primary,
   secondary, accent, neutral, semantic.
6. **Layouts are reusable compositions:** single column, split, bento, masonry,
   sidebar, full-bleed, cards, map-first, immersive.
7. **Style serves the task.** A decorative menu can be expressive; a game HUD or
   trading panel must stay functional. Contrast and semantic colors survive the
   style.
8. **Responsive is adaptation, not shrinking.** Regrid and reprioritize; keep
   targets and hierarchy.

Encoded in `templates/skills/ak-design/references/visual-directions.md` and the
direction step in `ak-design`.

## What changed in the kit

- `ak-design` chooses an **opening model** from user intent, not a binary
  commercial/utility split.
- `ak-design` requires an explicit **visual direction** across the five
  dimensions; a recolor is rejected.
- The full category map, five questions, twelve identities, eight palette
  structures, and nine compositions are lazy references, not always-on tokens.
- Always-on size: `ak-design` 1,499 tokens, router 896 tokens.
- Tests: 68/68.

## What is not shown

- No automated test that the model selects the right opening model for each
  category.
- No full 12 identities × 9 layouts matrix, and no visual regression.
- No claim that the references produce better designs; they are a vocabulary and
  a guardrail, not evidence.
- The source documents are local reference inputs under `specs/`, not package
  content.
