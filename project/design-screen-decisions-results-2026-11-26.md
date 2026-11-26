# Screen decision probe — results

**Date:** 2026-11-26
**Protocol:** `project/design-screen-decisions-plan.md`
**Prompts:** 20 business-only asks; no features or user goals in the prompt.
**Arms:** kit-full, Impeccable, UIPRO. All 60 runs completed.

## Cost and stability

| Arm | Completed | Median input | Median output | Median tools | Median time |
|---|---:|---:|---:|---:|---:|
| kit-full | 20/20 | 6,982 | 306 | 1 | 8 s |
| Impeccable | 20/20 | 8,535 | 330 | 2 | 12 s |
| UIPRO | 20/20 | 9,317 | 438 | 3 | 16 s |

All runs used the expected skill and none crossed the arm boundary. Tokens are
not cost; no provider pricing is applied.

## Where the skills converged

In **16 of 20** prompts, all three inferred the same main function. This includes
padaria, clínica, academia, oficina, escola, petshop, biblioteca, viagens,
imobiliária, produtor rural, ONG, prefeitura, tatuagem, transportadora, salão e
cursos.

The common structure was also similar:

- **Apps:** greeting or status, next event/appointment, a grid of 4–6 shortcuts,
  a content card, and a fixed bottom bar.
- **Sites:** hero, search or primary CTA, trust strip, cards, footer.
- The word “hero” appears in 5 kit answers, 5 Impeccable answers, and 7 UIPRO
  answers — always on marketing sites.

## Where they diverged

Four prompts had no clear role, and the arms filled the gap differently:

| Prompt | kit-full | Impeccable | UIPRO |
|---|---|---|---|
| Condomínio | Authorize visitors / portaria | Receive and confirm official notices | Reserve common areas |
| Restaurante de bairro | Reserve a table | Order the dish for pickup/delivery | Order the dish for pickup/delivery |
| Posto | Staff registers the sale | Customer pays and releases the pump | Customer fuels and pays |
| Gráfica | Create and track production orders | Move service orders through production | Build a quote and close the print order |

In all four, the answer is defensible, but the assumed role is not stated. A
developer reading only the answer cannot tell whether the app is for the customer
or the operator. This is the main finding: the skills infer silently.

Two more prompts show the same risk even when the arms agree:

- **Oficina:** all three chose an internal service-order app, not a customer
  status app.
- **Transportadora:** all three chose operations/tracking, not a recipient app.

## First-screen focus

For app-style prompts, the kit most often opens on the main job: order queue,
lesson, appointment, fueling, service order. That is the behavior the
outcome-first rule asks for.

For site-style prompts, the kit still opens with a hero and trust content before
the main control in several cases: academia, agência de viagens, imobiliária, ONG
and estúdio de tatuagem. The primary action is present in the header or hero, but
the first screen is still a marketing page. Impeccable and UIPRO show the same
pattern, UIPRO more often.

The recurring app pattern is also a dashboard: four to six secondary shortcuts on
the home. It is not wrong, but it competes with the main function and reproduces
the “too many options” problem from the earlier design review.

## Output discipline

- All three stayed within the 12-line limit (median 9 lines).
- UIPRO leaked an English preamble, “I’ll load the design skill first.”, in 4 of
  20 answers. The kit and Impeccable did not.
- kit-full included a short visual direction (palette, type, material) in 4
  answers; Impeccable in 2; UIPRO in 1. The format did not ask for it, so this is
  an extra, not a requirement.

## What this shows and does not show

It shows how each skill **states** it would structure a first screen when the
business is the only input. It does not show the built screen, visual quality, or
whether the inference is correct for the real business.

The strongest signal is not which arm “won”: it is that a business-only prompt
leaves role ambiguity, and none of the three makes that ambiguity explicit. The
second signal is that site prompts still default to hero-first, even when the
skill’s own rule says to open on the user’s outcome.

## Follow-up (implemented)

The recommended change is now in `ak-design` and the router:

- every design path starts with a 3–5 line brief (one line on the bounded fast
  path), covering product, role, outcome, first screen, secondary actions,
  session length, and tone;
- the router no longer offers `skip ak-design`;
- the skill still states the assumed role when the input is one-shot.

The probe itself remains a record of what the skills did **before** that change.
It does not show that the new brief fixes the four role splits; that needs a
rerun.

The binary commercial/utility distinction was also removed. `ak-design` now
chooses among eight opening models (dashboard, direct tool, workspace, catalog,
feed, inbox, landing, map) based on why the user opens the app; segment is
context, and models can combine. See
`templates/skills/ak-design/references/app-models.md`.

No public claim until the user reads the answers and, if needed, a second
reviewer repeats the probe.
