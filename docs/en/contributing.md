# Contributing

> **Status:** structure only. Written in M1. See the root
> [`CONTRIBUTING.md`](../../CONTRIBUTING.md) for the short version.

## Purpose

Give contributors the same rules the agent follows.

## Planned sections

1. **Development setup** — Node version, no external dependencies, running tests.
2. **Repository layout** — where source, templates, tests, evals, and docs live.
3. **Test-first workflow** — RED evidence, minimal fix, GREEN evidence, refactor.
4. **Skill authoring rules** — ID format, portable frontmatter, body budget,
   references, no host-specific fields in canonical files.
5. **Adapter contribution** — a new runtime needs a discovery probe, a fixture, and
   a documented failure mode.
6. **Documentation rules** — implemented vs planned vs unverified.
7. **Review expectations** — evidence, severity, no cosmetic noise.
8. **Release process** — versioning, changelog, approval gates; no publish without
   explicit authorization.
9. **Code of conduct** — link or inline statement.

## Acceptance criteria

- A new contributor can run the test suite from a clean clone.
- Every skill change is covered by a validator test.
