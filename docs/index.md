# AI Toolkit documentation

## Start here

| Page | What it covers |
|---|---|
| [Introduction](./introduction.md) | The problem, the approach, and what AI Toolkit is not |
| [Installation](./installation.md) | `init`, `update`, `doctor`, `uninstall`, targets, manifest |
| [Quick Start](./quick-start.md) | First session and the three working modes |
| [Architecture](./architecture.md) | Router, skills, scripts, memory, and boundaries |

## Working with aitoolkit

| Page | What it covers |
|---|---|
| [Workflows](./workflows.md) | Direct / Planned / Structural, verification, review, debugging |
| [Memory](./memory.md) | Session state, project memory, ADRs, reset workflow |
| [Design](./design.md) | Product understanding, direction, tokens, validation |
| [Security](./security.md) | Permissions, untrusted data, prompt injection, limits |

## Reference

| Page | What it covers |
|---|---|
| [Runtimes](./runtimes.md) | Discovery paths, `.agents/skills`, Claude Code shim, probes |
| [CLI](./cli.md) | Commands, flags, exit codes, manifest schema |
| [Token economics](./token-economics.md) | What is saved, what costs more, measured footprint |
| [Evaluation](./evaluation.md) | Fixtures, checks, records, metrics, limits |
| [Plugins](./plugins.md) | Planned optional integrations and the plugin contract |
| [Roadmap](./roadmap.md) | Milestones and current status |
| [Contributing](./contributing.md) | Development workflow and review rules |
| [FAQ](./faq.md) | Common questions and known limits |

## Documentation rules

1. Every page states what is **implemented**, **planned**, or **unverified**.
2. No numeric performance claim appears without a recorded run.
3. A compatibility claim requires a discovery probe, not a copied file.
4. Pages describe behavior that exists. Aspirational behavior is labeled.
5. Product documentation does not link to project-control records.
