# Quick Start

## Install

From a checkout, with Node.js 18 or newer:

```bash
node bin/cli.mjs init
```

After the first npm release:

```bash
npx agent-kit init
```

`init` installs the router, memory templates, scripts, and eight skills into
`.agents/skills/`, and adds a short block to `AGENTS.md`.

For Claude Code as well:

```bash
node bin/cli.mjs init --target all
```

## First session

The router is read every turn. Skills are advertised by name and description and
loaded only when relevant. You can mention one explicitly, for example `ak-review`.

Two usages:

- **Installed:** the agent decides when a skill matters. Lowest overhead.
- **Guided:** ask for “the agent-kit workflow”. The agent follows the modes and
  loads the named skills, producing more process artifacts at higher overhead.

## Project and learner profile

After `init`, generate the project profile and set the explanation level:

```bash
node .agent-kit/scripts/verify.mjs --level 1
node bin/cli.mjs scan
node bin/cli.mjs profile set testing beginner
node bin/cli.mjs profile explain auto
```

For OpenCode, install the policy plugin:

```bash
node bin/cli.mjs policy install
node bin/cli.mjs policy audit
```

The plugin denies `.env` access, force pushes, hard resets, destructive cleans,
and recursive deletes outside the workspace. `policy remove` removes it.

`scan` writes `.agent-kit/project.json`, a short `PROJECT.md` with the stack,
commands, and paths, and a starter `.agent-kit/verify.json` from the detected
commands. `hookLevel` is `auto`, so the gate scales with the diff. It never
overwrites an existing verify config. `profile` is per domain: a developer can be advanced in
JavaScript and a beginner in testing or security. `explain` accepts `concise`,
`brief`, `walkthrough`, or `auto`; with `auto`, the agent follows the domain level
and fades explanations as concepts are repeated.

## A trivial change

You ask for a null check in one file. The agent goes straight to the change, runs
the focused test, and answers briefly.

## A medium feature

You ask for a password-reset endpoint with rate limiting. The agent writes a short
mini-spec with acceptance criteria, implements incrementally, verifies each
criterion, reviews the full working tree, and runs the security checklist because
the change touches auth.

## A structural change

You ask to migrate billing to subscriptions. The agent asks a few high-impact
questions, records the decision, and works in checkpoints instead of starting to
code.

## A long session

Ask the agent to update `.agent-kit/state/STATE.md`, start a clean session, and
continue from it. The history is gone; the state, decisions, and next step remain.

## Check the install

```bash
node bin/cli.mjs doctor
```

It checks files, hashes, instruction blocks, the router budget, skill frontmatter,
duplicate IDs, and the permission profile.

## Permissions (opt-in, OpenCode)

```bash
node bin/cli.mjs init --target opencode --apply-permissions
```

Refuses to overwrite an existing `opencode.json`.

## Remove

```bash
node bin/cli.mjs uninstall
```

Modified files and state are preserved by default.
