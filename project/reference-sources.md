# Reference sources

> Local reference material only. The `specs/` and `examples/` directories are
> intentionally **not versioned**: they are working inputs, not part of the
> agent-kit project or its npm package. This page is the reproducible record of
> what was consulted and how to restore it.

## Specifications

The planning inputs live in `specs/` on the maintainer's machine and are not
committed. They are the authoritative source for the decisions recorded in
`project/spec-conflicts.md` and `project/v1-v2-comparison.md`.

| File | Role |
|---|---|
| `01_relatorio-pacotes-agentes-ia-engenharia-design.md` | Market and reference research |
| `02_spec_agent-kit.md` | Requirements interview and first proposal |
| `03_universal_ai_agent_skill_kit_specification.md` | v1.0.0 specification |
| `04_AnaliseCritica_Spec_Agent-Kit.md` | Critical review and v2 proposal |

## Design taxonomy inputs

Provided by the maintainer on 2026-11-27. Local reference, not package content.

| File | Role |
|---|---|
| `specs/app-design-options.md` | Consolidated functional, navigation, layout, and visual taxonomy |

The earlier `categorias_app.md` and `designs_app.md` are archived in
`specs/archive/` and are no longer the active input. The distilled, versioned
output is `templates/skills/ak-design/references/app-models.md` and
`templates/skills/ak-design/references/visual-directions.md`. The analysis is in
`project/design-taxonomy-2026-11-26.md`.

## API, data, and documentation research

Local research input, not package content. Moved from `project/` to the
unversioned reference area.

| File | Role |
|---|---|
| `specs/api_data_doc_research/` | API, data, documentation, and lifecycle research; distilled into `ak-api`, `ak-docs`, and the new-skills plan |

## Reference packages

Retrieved **2026-11-25**. Not dependencies, not distributed, not versioned.

| Local destination | Upstream | Revision | License |
|---|---|---|---|
| `examples/ecc/` | https://github.com/affaan-m/ECC | `4adeee6732a12d1540f49a4d50a38ce8c97f9a53` | MIT |
| `examples/impeccable/` | https://github.com/pbakaus/impeccable | `b49177d32788f2dc585c42831d845dacf1ebed2c` | Apache-2.0 |
| `examples/ui-ux-pro-max/` | https://github.com/nextlevelbuilder/ui-ux-pro-max-skill | `8db36338810d0942567b97ce439affd1619fcf31` | MIT |

### Restore commands

```bash
mkdir -p examples
git clone --depth 1 https://github.com/affaan-m/ECC examples/ecc
git clone --depth 1 https://github.com/pbakaus/impeccable examples/impeccable
git clone --depth 1 https://github.com/nextlevelbuilder/ui-ux-pro-max-skill examples/ui-ux-pro-max
```

For an exact revision, clone and check out the pinned SHA:

```bash
git -C examples/ecc checkout 4adeee6732a12d1540f49a4d50a38ce8c97f9a53
git -C examples/impeccable checkout b49177d32788f2dc585c42831d845dacf1ebed2c
git -C examples/ui-ux-pro-max checkout 8db36338810d0942567b97ce439affd1619fcf31
```

Do not execute upstream install scripts. Preserve each upstream `LICENSE` and
`NOTICE` file. See `THIRD-PARTY-NOTICES.md`.

## Why they are not versioned

- Combined size is ~282 MB across ~10.6k files, dominated by tests, docs, demos,
  and assets that agent-kit never imports.
- They are comparison material, not project source.
- Pinning the revision here keeps the reference reproducible without bloating
  every clone.
