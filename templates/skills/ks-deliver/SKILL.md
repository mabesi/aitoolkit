---
name: ks-deliver
description: "Write documentation or ship a change: README, quickstart, guides, reference, ADR, runbook, changelog, migration guide, release, rollback, and handoff. Use when docs are missing or a change is ready to deliver."
license: MIT
---

# ks-deliver

Write for the reader's task, not for the author's memory. Docs ship with the
change that makes them true.

## When to use

- A README, quickstart, user guide, how-to, reference, explanation, ADR,
  runbook, changelog, or migration guide.
- A change that alters setup, behavior, commands, screenshots, contracts, or
  operation.
- Documentation that is missing, stale, too long, or hard to follow.
- A change that is ready to release or hand off, including changelog, runbook,
  rollback, and evidence.

Skip for a code comment that belongs beside the code.

## Procedure

1. **Name the reader and the type.** Use the Diátaxis split: tutorial, how-to,
   reference, explanation; add README, ADR, runbook, changelog, or migration
   guide when needed. Do not mix types.
2. **Find the source of truth.** Code, OpenAPI, schema, config, tests, or
   decisions. Link to it; do not duplicate it in prose.
3. **Outline before writing.** A README starts with what/why, install, quickstart,
   usage, docs links, support, license. A how-to starts with
   prerequisites, numbered steps, and the expected result.
4. **Write the shortest useful version.** Short sentences, active voice, second
   person, descriptive headings, concrete commands, and expected output. Define
   jargon on first use.
5. **Test the examples.** Run every command and snippet clean; if it cannot run,
   mark it `UNVERIFIED`.
6. **Use docs-as-code.** Keep docs in the repo and review them with the code; use
   relative links and versioned assets.
7. **Make it accessible and translatable.** Alt text, descriptive links, heading
   hierarchy, no color-only meaning, short sentences. Write in the project's language;
   package artifacts stay English.
8. **Keep it fresh.** Archive superseded pages; update changelog and deprecations;
   check links and screenshots.

## Document types

- **README:** what it is, why, install, quickstart, usage, docs, support,
  license, maintainers.
- **Tutorial:** guided learning; one path; working result.
- **How-to:** solve a real task; prerequisites, steps, result, common errors.
- **Reference:** exact facts: commands, options, endpoints, fields, limits.
- **Explanation:** context, trade-offs, architecture, why.
- **ADR:** context, decision, alternatives, consequences.
- **Runbook:** trigger, checks, commands, rollback, escalation.
- **Changelog:** added, changed, deprecated, removed, fixed, security.
- **Migration guide:** who is affected, before/after, steps, rollback.

## Small-project defaults

- One README, one quickstart, one how-to per core task.
- API reference generated from the contract when one exists.
- One changelog; one ADR per hard-to-reverse choice.
- No docs portal, CMS, or metrics program until the docs exist.

## Delivery

At close, ship the smallest evidence-backed handoff:

- changelog entry for behavior, contract, or operation changes;
- runbook step for new setup, migration, backup/restore, or rollback;
- one short ADR only for a hard-to-reverse choice;
- verification evidence: checks run, results, and anything `UNVERIFIED`;
- known limitations and the next action.

Do not automate deployment unless asked. Do not claim a release is ready without
the evidence.

## Output

- Reader, document type, and source of truth.
- Files changed and what was verified.
- Commands/examples run; anything `UNVERIFIED`.

## Anti-patterns

- README that describes the project but never shows how to run it.
- Quickstart that only works on the author's machine.
- Mixing tutorial, reference, and explanation in one page.
- Stale screenshots or commands.
- Absolute links that break in a clone or fork.
- Documenting an API twice by hand.
- Long introductions before the first useful instruction.

## Reference

`references/doc-patterns.md` has the type matrix, README/quickstart/how-to/
reference/ADR/runbook/changelog templates, style rules, and review checklist.
