# Quick Start

## Install

With Node.js 18 or newer, from a checkout (pre-release):

```bash
npm install -g /path/to/agent-kit
agent-kit init
```

Inside the package checkout, `node bin/cli.mjs <command>` works the same way.
After the first npm release, the command will be `npx agent-kit init`.

`init` installs the router, memory templates, scripts, and eight skills into
`.agents/skills/`, and adds a short block to `AGENTS.md`.

For Claude Code, Codex, and Cursor as well:

```bash
agent-kit init --target all
```

## First session

The router is read every turn. Skills are advertised by name and description and
loaded only when relevant. You can mention one explicitly, for example `ak-review`.

Two usages:

- **Installed:** the agent decides when a skill matters. Lowest overhead.
- **Guided:** ask for “the agent-kit workflow”. The agent follows the modes and
  loads the named skills, producing more process artifacts at higher overhead.

## Project and learner profile

After `init`, detect the project commands, then check the install:

```bash
agent-kit scan
node .agent-kit/scripts/verify.mjs --level 1
agent-kit profile set testing beginner
agent-kit profile explain auto
```

`scan` writes `verify.json` only when it detects a test command. If it does not,
create `.agent-kit/verify.json` yourself:

```json
{ "checks": { "test": "npm test" }, "hookLevel": "auto" }
```

`verify` exits 2 when that file is missing; it never reports a green run without
checks.

For OpenCode, install the policy plugin:

```bash
agent-kit policy install
agent-kit policy audit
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
agent-kit doctor
```

It checks files, hashes, instruction blocks, the router budget, skill frontmatter,
duplicate IDs, and the permission profile.

## Permissions (opt-in, OpenCode)

```bash
agent-kit init --target opencode --apply-permissions
```

If `opencode.json` already exists, `--apply-permissions` leaves it untouched and
asks you to merge manually. `agent-kit policy install` merges the profile instead.

## Remove

```bash
agent-kit uninstall
```

Modified files and state are preserved by default.
