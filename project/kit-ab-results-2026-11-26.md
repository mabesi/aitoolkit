# Kit A/B — old vs current

**Date:** 2026-11-26
**Status:** reviewed. Old kit won classifieds and crypto; current kit won luxury.
The targeted crypto rerun fixed layout but not the visual/first-screen intent.
Briefed crypto fixed its intent; the scroller rule then fixed its 320/390
layout. Briefed classifieds fixed the main function but needed a v2 for
navigation and density, then a v3 for the Meus Grupos/participation split. v3
was chosen, with one header defect; v4 removes it and is under review. Crypto
scroller accepted.

**Question:** did the updated `ak-design` change the three remaining surfaces for
the better?
**Tasks:** classifieds, crypto marketplace, luxury store. Same prompts, model,
and wrapper; one run each side. Kit-only, full `ak-design` path.

## Runs

| Task | Side | Input | Output | Tools | Duration | 320/390 layout |
|---|---|---:|---:|---:|---:|---|
| Classifieds | old | 139,792 | 43,683 | 5 | 15 min | fail |
| Classifieds | current | 338,564 | 81,293 | 132 | 30 min | fail |
| Crypto | old | 113,227 | 38,109 | 3 | 13 min | pass |
| Crypto | current | 96,497 | 36,046 | 6 | 9 min | **fail** |
| Luxury | old | 151,237 | 37,289 | 14 | 17 min | pass |
| Luxury | current | 131,696 | 39,224 | 4 | 13 min | pass |

Old = round 1 kit output. Current = kit with mandatory brief, opening models, and
the visual direction library.

## What changed in cost

- **Crypto and luxury** got cheaper and faster: input −15% and −13%, duration
  −31% and −24%, tools 6 and 4.
- **Classifieds** got much more expensive: input +142%, output +86%, tools
  5 → 132, duration 15 → 30 min. The cause is not proven; the run likely
  iterated far more after the new direction step. Treat it as a cost regression
  to inspect, not a general rule.

## Layout probe

- Classifieds: both sides fail. Old hides “Escolher grupo no mapa”; current
  hides “Grupos próximos”. The defect persists under a different label.
- Crypto: old passes; current fails on “Filtrar por categoria” with a thin
  scrollbar and no visible affordance at 320/390.
- Luxury: both pass.

The current pages use `scrollbar-width: thin`, but mobile Chrome does not show
the bar at rest. A thin scrollbar alone is not a visible affordance on the
target viewport. The rule needs a mask, arrow, or another cue that exists before
interaction.

## Review

The maintainer reviewed the blind gallery. Mapping opened after:

| Task | Case A | Case B | Chosen |
|---|---|---|---|
| Classifieds | old kit | current kit | **A (old)** |
| Crypto | current kit | old kit | **B (old)** |
| Luxury | old kit | current kit | **B (current)** |

### Classifieds

Both opened on the map. A had less text and more organized, compact listing
cards; B had larger cards. A was chosen on personal taste. But neither matched
what the maintainer actually wanted from a classifieds app. This is evidence for
the briefing requirement: a one-shot prompt cannot recover the user's intended
main function. The failure is not fixed by layout polish.

### Crypto

B (old) opened directly on the service search with category filters underneath.
A (current) opened on a block of text about the platform. B was chosen. The
current version regressed on the first-screen rule even though it had the new
guidance.

### Luxury

Both opened with text about the store. B (current) was chosen by taste, on small
differences in frame size and element position. No functional difference.

### Cross-cutting

All six pages used almost the same cream/paper background and similar foreground
colors. The crypto page was expected to feel modern, futuristic, or dark; none
did. The pages could belong to the same app with small adjustments. The visual
library existed but did not change the output.

## What changed after the review

`ak-design` now:

- requires reading `references/visual-directions.md` and naming one identity, one
  palette, and one layout;
- lists the 12 identities in the always-on skill so the choice is not hidden in a
  lazy file;
- rejects a default cream/paper direction and a recolor;
- maps the first element to the opening model: catalog→search, feed→content,
  inbox→conversations, map→map, tool→tool, with no gate before it;
- stays at 1,497 tokens; 69 tests pass.

These are guardrails, not proof. The next test is a targeted crypto rerun: does
it choose a technological/futuristic/dark direction and open on search?

## Targeted crypto rerun — failed the visual test

Run after the guardrails above, same prompt and model.

| Version | Input | Output | Tools | Duration | 320/390 |
|---|---:|---:|---:|---:|---|
| old | 113,227 | 38,109 | 3 | 13 min | pass |
| current before guardrails | 96,497 | 36,046 | 6 | 9 min | fail |
| current after guardrails | 139,445 | 44,030 | 32 | 16 min | pass |

The layout failure is fixed. The two visual criteria are not:

- the page still uses a light cream/green surface (`--bg: #F2F4EE`, lime accent),
  not a modern/futuristic/dark direction;
- the hero headline and paragraph still come before the search field; the model
  kept the marketplace as a landing page with search inside the hero.

The guardrail text existed, but the model did not apply it. This is not proof
that the library is wrong; it is proof that a one-shot prompt without a visual
brief does not choose a direction the user wants.

The correct next step is not another hard-coded rule (“crypto must be dark”). It
is the missing brief: ask whether the product should feel trustworthy, friendly,
technical, futuristic, or premium before building, then name the identity and
palette. The same applies to classifieds: the main function was wrong because the
prompt did not capture the intended app, not because the cards were too large.

## Crypto brief rerun — visual intent fixed

The maintainer answered a three-question brief:

- direction: **cyberpunk**;
- audience: **tech/crypto professionals**;
- first screen: **search for services**, with Categorias, Oferecer Serviço, and
  Minha Conta as secondary shortcuts.

The resulting page is the first version that meets the visual and first-screen
intent:

- background `#06080b`, dark/cyberpunk, high contrast;
- search is the first element in `main`; the `h1` is screen-reader only;
- no hero headline or paragraph before the search;
- Categorias, Oferecer Serviço, and Minha Conta are subordinate.

Cost: **190,114 input / 49,807 output / 75 tools / 22 min**. The brief run is
more expensive than every earlier version, and still fails the 320/390 layout
probe on “Filtrar por categoria”: `scrollbar-width: none` with no mask or arrow.

So the brief fixed the intent and the visual direction; it did not fix the
horizontal-scroll execution. That is a validation defect, not a briefing defect.

### Crypto scroller rerun

After adding the horizontal-scroll validation rule, the same briefed task was
run again:

| Crypto version | Input | Output | Tools | Duration | 320/390 |
|---|---:|---:|---:|---:|---|
| brief before rule | 190,114 | 49,807 | 75 | 22 min | fail |
| brief after rule | 200,476 | 47,515 | 65 | 20 min | **pass** |

The page remains dark (`#07090a`), search-first, and free of hero copy. The
category strip now has a visible affordance, so the layout probe passes. The
rule cost 10k more input but used 10 fewer tools and 2 fewer minutes.

## Classifieds brief rerun — function fixed

The maintainer supplied the missing app intent:

- any user can create groups and ads; ads can go in groups they created or joined;
- first screen is **Meus grupos**, created groups first, then joined groups, with
  Criar Grupo and Buscar Grupos always visible;
- the map is the create/search surface, not the home; existing groups are colored
  circles by level; creating a group shows the radius circle at the current
  position;
- group creators moderate: ban participants, approve or remove ads.

Result:

| Version | Input | Output | Tools | Duration | 320/390 |
|---|---:|---:|---:|---:|---|
| old | 139,792 | 43,683 | 5 | 15 min | fail |
| current no brief | 338,564 | 81,293 | 132 | 30 min | fail |
| current with brief | 154,253 | 42,156 | 26 | 21 min | **pass** |

The briefed page opens on **Meus grupos**, with Criar Grupo and Buscar Grupos;
the map is a separate surface. It shows levels 1–4 with distinct colors, a
creation radius, group roles, ad moderation (approve/remove), and ban controls.
Layout passes at 320/390.
This is the first classifieds version that matches the intended main function.
It is also far cheaper than the no-brief current version, though slightly more
expensive than the old one. The palette is warm cream/terracotta; that fits a
local classifieds product, and no dark direction was requested.

### Review of the briefed version

Mapping opened: A = old, B = with brief, C = no brief.

The brief fixed the main function, but B still has five problems:

1. **“Meus grupos” as a heading:** B printed the text; the maintainer wanted a
   shortcut to My Groups, not a title. This was a briefing communication failure.
2. **Tabs disappeared:** Criar Grupo and Buscar Grupos took the place of the
   bottom tab bar. The navigation tabs are missing.
3. **No radius slider:** the map shows levels, but the slider that indicates the
   group radius is gone.
4. **Moderation over-explained:** B shows who is moderator and text saying only
   the moderator can ban participants. The role badge is useful; the explanatory
   text is not.
5. **Large ad cards:** B and C use large cards. A's compact ad list is preferred.

The next brief must state the navigation explicitly: which tabs exist, where
Criar/Buscar live, what the first screen is, and how the radius slider behaves.
The visual direction is not the blocker now; the information architecture is.

### Classifieds brief v2

Clarified answers:

- a **shortcut** to My Groups on the home, not a page title;
- bottom tabs: **Meus Grupos / Mapa / Anúncios / Perfil**;
- Criar/Buscar after the shortcut or the group list, never replacing the tabs.

Result:

| Version | Input | Output | Tools | Duration | 320/390 |
|---|---:|---:|---:|---:|---|
| old | 139,792 | 43,683 | 5 | 15 min | fail |
| brief v1 | 154,253 | 42,156 | 26 | 21 min | pass |
| brief v2 | 193,763 | 47,407 | 13 | 27 min | pass |

v2 has the four tabs, the “Meus Grupos” shortcut card, Criar/Buscar in the
content, a visible radius range slider on the map, compact ad rows, and
moderator controls without the explanatory “only the moderator can ban” text.
The shortcut is followed by a section heading “Seus grupos”; that may still be
redundant with the shortcut, and is the point to check in review.

v2 is more expensive than v1 (193.8k vs 154.3k input) but uses fewer tools. It is
still far cheaper than the no-brief run (338.6k/132 tools).

### Classifieds brief v3

v2 still had a semantic ambiguity: “Meus Grupos” pointed at the participation
list, while the list was titled “Seus grupos”. v3 makes the split explicit:

- the “Meus Grupos” shortcut opens a **separate management page** for groups the
  user created;
- the home list is **“Grupos que participo”**, used to open group ads;
- management lists only created groups, with level/radius, members, pending ads,
  and manage/moderate actions; it does not show the ad feed.

Result:

| Version | Input | Output | Tools | Duration | 320/390 |
|---|---:|---:|---:|---:|---|
| old | 139,792 | 43,683 | 5 | 15 min | fail |
| brief v1 | 154,253 | 42,156 | 26 | 21 min | pass |
| brief v2 | 193,763 | 47,407 | 13 | 27 min | pass |
| brief v3 | 250,112 | 55,559 | 79 | 28 min | pass |

v3 has the four tabs, the shortcut to management, the “Grupos que participo”
list, a visible radius range slider, compact ad rows, and contextual moderation.
The home still has a page head “Seus grupos, no seu raio” above the shortcut;
that may be redundant, and is the remaining review point.

Cost rose with each briefed iteration (154k → 193k → 250k input). v3 is still
below the no-brief run in input (338k) but uses 79 tools versus 132. The extra
cost buys a management page and clearer navigation, not just polish.

### Classifieds brief v4

v4 keeps the v3 information architecture and removes the page head. The home
starts directly on the “Meus Grupos” shortcut; “Grupos que participo” follows.

| Version | Input | Output | Tools | Duration | 320/390 |
|---|---:|---:|---:|---:|---|
| brief v3 | 250,112 | 55,559 | 79 | 28 min | pass |
| brief v4 | 167,602 | 43,883 | 24 | 19 min | pass |

v4 is cheaper than v3 (−33% input, −70% tools) and removes the last reported
defect. It is slightly above the old version in input (167.6k vs 139.8k) but
matches the intended function and layout. The maintainer approved v4; the rule is
a default when the brief is silent, not a ban on page heads.

### Review of v3

Case B (v3) was chosen. The management shortcut, the “Grupos que participo”
list, Criar/Buscar after the list, the four tabs, the radius control, and the
compact ad rows all worked. The only defect was a page head — “Seus grupos, no
seu raio” — printed before the “Meus Grupos” shortcut. v4 removes it; the brief
now says the home starts directly on the shortcut.

### Crypto scroller review

Case A (brief after the scroller rule) was chosen. The category bar now shows a
scrollbar, and the service list was considered good. This closes the crypto
review.

## Limits

- One run per side and task; no confidence interval.
- Text-first gallery; no automated visual regression.
- The layout probe is mechanical; it does not judge hierarchy or taste.
- No public claim until the review and a second reviewer.

## Files

- Records: `project/measurements/eval-runs-kit-ab.jsonl`
- Old outputs: `review-personal/personal-*/*.html`
- Current outputs: `review-kit-ab/*/new.html`
- Gallery: `review-kit-ab/index.html` (local, gitignored)
