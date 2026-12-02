# Contributing

## Setup

- Node.js 22 or newer.
- No external dependencies.
- Run the suite with `npm test` (`node --test`).

## Before changing code

1. Read `AGENTS.md`.
2. Read the relevant skill and the code it affects.
3. For a large change, open an issue first.

## Tests

- Add a failing test for behavior, confirm it fails for the intended reason, then
  implement the smallest change that passes.
- Test behavior and contracts, not private internals.
- Keep tests independent.

## Adding or changing a skill

- Directory and frontmatter `name` must match.
- ID must match `^atk-[a-z0-9-]+$`.
- Frontmatter is portable: `name`, `description`, and optionally `license`,
  `compatibility`, `metadata`. Host-specific fields belong in an overlay.
- The description must front-load the trigger; some runtimes shorten it.
- Keep the body under the soft budget of 1,500 estimated tokens. Move long
  material to `references/`.
- Run `npm test`; the skill test validates every shipped skill.

## Changing the token surface

```bash
npm run tokens
npm run tokens:append
```

`tokens:append` records a clean change in
`project/measurements/package-tokens.jsonl`. Do not append from a dirty tree if
you intend the record to be a baseline.

## Evaluation

```bash
node evals/run.mjs list
node evals/run.mjs run <fixture> --agent baseline|kit --model <provider/model>
```

Execution is opt-in with `--execute` and costs tokens. Record results; do not
claim a percentage from one run.

## Commit messages

Conventional Commits:

```text
<type>: <description>
```

Types: `feat`, `fix`, `refactor`, `docs`, `test`, `chore`, `perf`, `ci`.

## Publication

Do not push, create a release, or publish to npm without explicit maintainer
approval for that action.

## License

MIT. Do not copy content from local reference snapshots into the package without
attribution and a license check.
