# FAQ

> **Status:** structure only. Written in M3.

## Purpose

Answer the questions that decide adoption, honestly.

## Planned questions

1. **Is this another agent framework?** No. It is skills, templates, and scripts.
2. **Does it replace my current setup?** No. It installs into the project and can
   coexist; IDs are namespaced with `ak-`.
3. **Which runtimes are supported?** Documented discovery is not proof; see
   Runtimes for what has been probed.
4. **Does it work with Claude Code if it uses `.agents/skills/`?** Not directly;
   a per-skill symlink shim is installed.
5. **How much does it save in tokens?** Depends on workload; measured, not
   promised. See Token economics.
6. **Does it send my code anywhere?** No telemetry and no runtime network calls.
7. **Does it need Node?** Yes, for the installer and deterministic scripts.
8. **Can I use it on a monorepo?** Nested discovery is runtime-dependent; see
   Runtimes.
9. **Can I customize a skill?** Yes; `update` preserves locally modified files.
10. **What happens on uninstall?** Unmodified files are removed; modified files
    are preserved and reported.
11. **Does it enforce security?** It provides checklists and optional permission
    profiles. The runtime is the enforcement boundary.
12. **Why not just use a bigger pack?** Because an always-on prefix competes with
    the task. See Introduction.
13. **Is the design pipeline mandatory?** Only for UI work, and it scales with the
    surface.
14. **What is explicitly out of scope?** Being a harness, a graph engine, or a
    deployment tool.

## Acceptance criteria

- Every answer distinguishes implemented, planned, and unverified behavior.
- No answer contains an unmeasured numeric claim.
