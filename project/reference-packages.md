# Reference package inventory

Snapshots live in `examples/` on the maintainer's machine. They are **local
reference material, not versioned**, and not shipped. Their pinned upstream
revisions and restore commands are recorded in
[`project/reference-sources.md`](./reference-sources.md).

## Summary

| Package | Revision | License | Size | Purpose in this project |
|---|---|---|---|---|
| ECC | `4adeee6` (2026-11-19) | MIT | ~120 MB | Planning and engineering workflow reference; also the user's current harness |
| Impeccable | `b49177d` (2026-11-18) | Apache-2.0 | ~143 MB | Design direction, critique, polish, and visual verification reference |
| UI/UX Pro Max | `8db3633` (2026-11-25) | MIT | ~31 MB | Searchable design knowledge (styles, palettes, typography, UX rules, stacks) |

## ECC

Measured contents: **328 skills**, **72 agents**, **99 commands**, **8 hooks**,
22 language rule sets under `rules/`, and a large `docs/` tree (2,928 Markdown
files, of which 518 are `SKILL.md` under `docs/`).

Directly relevant material observed:

- `commands/plan.md` — restates requirements, assesses risk, produces a phased
  plan, and **waits for explicit confirmation** before touching code. Accepts a
  PRD artifact and writes `.claude/plans/{name}.plan.md`.
- `commands/multi-plan.md` — dual-model planning variant.
- `skills/blueprint/SKILL.md` — turns a one-line objective into one-PR-sized
  steps with self-contained context briefs, a dependency graph with parallel
  detection, an adversarial review gate, and a plan-mutation protocol. Explicitly
  declines single-PR tasks.
- `skills/plan-orchestrate/SKILL.md` — maps a plan step to the right command,
  fails closed when a command cannot carry plan scope.
- `skills/strategic-compact/SKILL.md` — compaction at logical phase boundaries.
- `skills/context-budget/SKILL.md` — routes live context checks to the native
  meter instead of scanning files.
- `skills/architecture-decision-records/`, `skills/context-and-decisions/`,
  `skills/eval-harness/`, `skills/verification-loop/`, `skills/security-review/`,
  `skills/tdd-workflow/`, `skills/systematic-debugging`-equivalent material.
- `.opencode/` exists in the upstream tree, so ECC already ships an OpenCode
  adapter. Useful as a working compatibility reference.
- `rules/` is organized per language (`common`, `typescript`, `python`, …),
  which supports the "always-on stays minimal" principle.

Observations relevant to agent-kit:

1. ECC validates the value of the *flow* (plan → implement → verify → review)
   more than the value of any individual skill.
2. Its surface is very large. This is the failure mode agent-kit must not copy:
   the user explicitly chose a lightweight package for solo/small teams.
3. Its `plan` command already encodes a human approval gate and a plan artifact.
   That is the strongest single pattern to adopt.
4. It demonstrates real OpenCode support, which reduces adapter guesswork.

## Impeccable

Measured contents: `skill/SKILL.src.md`, **45 reference playbooks** under
`skill/reference/`, 5 subagent definitions under `skill/agents/`, plus `PRODUCT.md`
and `DESIGN.md` at the repository root.

Directly relevant material observed:

- A **mode** taxonomy: `Persuade`, `Operate`, `Read`, `Experience`, chosen from
  the requested surface. This is a stronger primitive than a banned-cliché list.
- A command surface (`shape`, `init`, `document`, `extract`, `critique`, `audit`,
  `polish`, `bolder`, `quieter`, `distill`, …) mapped to reference playbooks.
- A documented **setup step** that loads `PRODUCT.md` and `DESIGN.md` as a map
  and reads only the sections a task needs — progressive disclosure in practice.
- A rendered-result verification loop (`shot`), not a static-only audit.
- `docs/PLAN-REVIEW.md` and `docs/COMP-FIDELITY.md` describe plan review and
  fidelity-to-design gates.

Observations relevant to agent-kit:

1. Impeccable explicitly rejects "prohibit clichés ⇒ creativity". It demands a
   product brief and a chosen visual world. This independently confirms spec
   `04` §4.1.
2. Its design-system artifacts are multi-file (`PRODUCT.md`, `DESIGN.md`,
   `tokens`, components, platforms), not a single 40-line file.
3. Much of its weight comes from a Rust engine and snapshot tests (143 MB). That
   is exactly the kind of heavy dependency agent-kit must not require.

## UI/UX Pro Max

Measured contents: 13 `SKILL.md` files, searchable CSV/JSON data under
`src/ui-ux-pro-max/data/` (styles, products, palettes, fonts, UX guidelines,
icons, charts, stacks), a Python search/design-system toolchain, and a CLI that
installs into multiple runtimes.

Directly relevant material observed:

- The main skill is explicitly a **searchable local knowledge base**, queried on
  demand rather than dumped into context. Its own SKILL.md states: read the full
  rule text on demand, not every time.
- Priority-ordered rule categories (accessibility → touch → performance → style
  → layout → typography/color → animation → forms → navigation → charts).
- `data-provenance.json` and license files for embedded fonts/icons — a good
  model for attribution hygiene.
- The repository carries demo projects and screenshots (bulk of its 31 MB).

Observations relevant to agent-kit:

1. The reusable idea is "query a curated dataset on demand", not "ship 80 styles
   in the prompt".
2. Its data is MIT-licensed, but the *data volume* is large; importing it
   wholesale would contradict the lightweight goal.
3. Any compatibility claim for its 11+ runtimes still needs verification against
   each runtime's current docs; the README is not proof.

## Cross-package conclusions used in planning

| Conclusion | Evidence |
|---|---|
| Progressive disclosure is the common winning pattern | Impeccable setup map; UIPRO on-demand query; ECC rules split per language |
| Planning quality comes from gates, not prose | ECC `plan` waits for confirmation; Blueprint adds an adversarial review gate |
| Design quality needs product understanding + rendered feedback | Impeccable modes + `shot`; spec `04` §4 independently argues the same |
| Large surfaces are the main risk | ECC's 328 skills / 99 commands vs. the developer's stated solo/small-team target |
| Reference snapshots must stay out of the package | 294 MB combined, mostly tests, docs, demos, and assets |
