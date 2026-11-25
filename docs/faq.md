# FAQ

## Is agent-kit another agent framework?

No. It is a set of skills, templates, and scripts installed into a project.

## Does it replace my current setup?

No. Skills are namespaced with `ak-` and installed into `.agents/skills/`. They
can coexist with other skill sources.

## Which runtimes are supported?

OpenCode is verified. Claude Code gets a symlink shim but its discovery has not
been probed. Codex, Cursor, Antigravity, and Gemini CLI are documented to read
`.agents/skills/` but are not claimed as supported until probed.

## Does Claude Code read `.agents/skills/`?

No. The installer creates one relative symlink per skill under `.claude/skills/`.

## How much does it save in tokens?

Depends on the workload. The package records its own footprint and the mechanisms
it uses; savings are measured, not promised. See Token economics and Evaluation.

## Does it send my code anywhere?

No telemetry and no runtime network calls.

## Does it need Node?

Yes, for the installer and deterministic scripts. Node 18 or newer.

## Can I use it in a monorepo?

Runtime discovery varies. OpenCode and Codex walk ancestors; Claude Code loads
project skills from the start directory upward. Probe your layout before relying
on it.

## Can I customize a skill?

Yes. `update` preserves files whose hash no longer matches the manifest.

## What happens on uninstall?

Unmodified files are removed. Modified files and state are preserved and
reported. Use `--force` or `--purge-state` deliberately.

## Does it enforce security?

It provides checklists, secret redaction, and an opt-in OpenCode permission
profile. The runtime is the enforcement boundary.

## Why not use a bigger skill pack?

An always-on prefix competes with the task. agent-kit keeps the router small and
loads procedures on demand.

## Is the design pipeline mandatory?

Only for UI work, and it scales with the surface. A refinement is lighter than a
redesign.

## What is explicitly out of scope?

Being a harness, a graph engine, a deployment tool, or a replacement for review.
