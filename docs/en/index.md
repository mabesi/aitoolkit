# agent-kit documentation

> **Status:** structure only. Each page defines its scope and the sections it
> will contain. Content is written alongside the milestone that implements it.

## Start here

| Page | What it covers | Written in |
|---|---|---|
| [Introduction](./introduction.md) | The problem, the approach, and what agent-kit is not | M1 |
| [Installation](./installation.md) | `init`, `update`, `doctor`, `uninstall`, targets, manifest | M1 |
| [Quick Start](./quick-start.md) | First session and the three working modes | M1 |
| [Architecture](./architecture.md) | Router, skills, agents, scripts, and boundaries | M1 |

## Working with agent-kit

| Page | What it covers | Written in |
|---|---|---|
| [Workflows](./workflows.md) | Direct / Planned / Structural, verification, review, debugging | M2 |
| [Memory](./memory.md) | Session state, project memory, ADRs, retrieval | M1 |
| [Design](./design.md) | Product understanding, visual direction, tokens, validation | M3 |
| [Security](./security.md) | Permissions, untrusted data, prompt injection, destructive actions | M2 |

## Reference

| Page | What it covers | Written in |
|---|---|---|
| [Runtimes](./runtimes.md) | Discovery paths, `.agents/skills`, Claude Code shim, probes | M1 |
| [CLI](./cli.md) | Commands, flags, exit codes, manifest schema | M1 |
| [Plugins](./plugins.md) | Graph client, browser QA, deep security | M3 |
| [Token economics](./token-economics.md) | What is saved, what costs more, how it is measured | M2 |
| [Evaluation](./evaluation.md) | Fixtures, metrics, run records, claims policy | M2 |
| [Roadmap](./roadmap.md) | Milestones, dependencies, acceptance gates | M1 |
| [Contributing](./contributing.md) | Development workflow and review rules | M1 |
| [FAQ](./faq.md) | Common questions and known limits | M3 |

## Planning records

The reasoning behind the design is kept in [`docs/`](../):

- [Source inventory](../source-inventory.md)
- [Reference packages](../reference-packages.md)
- [Specification conflicts](../spec-conflicts.md)
- [v1 vs v2 analysis](../v1-v2-comparison.md)
- [Runtime compatibility](../runtime-compatibility.md)
- [Token economics](../token-economics.md)
- [Graphify report](../graphify.md)

## Documentation rules

1. Every page states what is **implemented**, what is **planned**, and what is
   **unverified**.
2. No numeric performance claim appears without a link to a recorded run.
3. A compatibility claim requires a discovery probe, not a copied file.
4. Pages describe behavior that exists. Aspirational behavior is labeled.
