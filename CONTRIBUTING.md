# Contributing to aitoolkit

Thanks for your interest. The project is in its design phase, so the most useful
contributions right now are specification review, compatibility probes, and
evaluation scenarios — not large code drops.

## Before you start

- Read [`AGENTS.md`](./AGENTS.md). It is the project constitution.
- Read [`project/spec-conflicts.md`](./project/spec-conflicts.md) to see which decisions
  are settled and which are still open.
- For a large change, open an issue first. Do not open a pull request that
  silently resolves a specification conflict.

## Development workflow

1. **Read before changing.** Inspect the relevant code, contracts, and prior
   decisions.
2. **Test first.** Write a failing test, confirm it fails for the intended
   reason, then implement the smallest change that makes it pass.
3. **Keep skills small.** A skill is a procedure, not an essay. Move long
   material to `references/` and load it on demand.
4. **Verify, do not assert.** Record the commands you ran and their results.
5. **Do not publish.** Pushing to a remote, creating a release, or publishing to
   npm requires explicit maintainer approval at the time of the action.

## Adding or changing a skill

- Use a lowercase kebab-case ID prefixed with `atk-`.
- The `name` field must match the directory name.
- Frontmatter must be portable: `name`, `description`, and optionally `license`,
  `compatibility`, and `metadata`. Host-specific fields belong in an overlay, not
  in the canonical file.
- Descriptions must front-load the trigger, because some runtimes shorten them.
- Keep the body under the soft budget; a validator enforces a hard gross-bloat
  limit.

## Commit messages

Conventional Commits:

```text
<type>: <description>
```

Types: `feat`, `fix`, `refactor`, `docs`, `test`, `chore`, `perf`, `ci`.

## Reporting problems

- Bugs and feature requests: GitHub Issues.
- Security issues: see [`SECURITY.md`](./SECURITY.md). Do not open a public issue.

## License

By contributing, you agree that your contribution is licensed under the MIT
license in [`LICENSE`](./LICENSE). Do not paste code from the reference
snapshots in `examples/` into aitoolkit source.
