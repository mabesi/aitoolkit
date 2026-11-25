# Host skill portfolio audit — 2026-11-25

**Status:** proposal. **Nothing was moved, deleted, or applied.**
**Scope:** the host OpenCode skill directory, **not the agent-kit package**.
**Source data:** `project/measurements/host-skill-portfolio-audit.json` and
`project/measurements/host-skill-portfolio-audit.csv`.

> **These 329 skills are not part of agent-kit.** They live in the user's global
> `~/.config/opencode/skills` directory, an external installation that includes
> ECC skills and other third-party skills (for example `impeccable`, Apache 2.0).
> The agent-kit package ships seven `ak-*` skills under `templates/skills/`; its
> always-on footprint is **~1,235 tokens** (router 882 + metadata 353). None of
> the 329 host skills is in the repository or the npm tarball.

## 1. Why this audit exists

After removing the 11 duplicated `SKILL.md` bodies from `instructions`, the host
still carries **~31,650 always-on tokens**:

| Component | Tokens |
|---|---:|
| `INSTRUCTIONS.md` | 2,188 |
| Metadata for 329 skills | 29,462 |
| **Total** | **~31,650** |

The metadata is paid every turn, whether a skill is used or not. This audit asks
which skills actually earn that cost.

## 2. Method

1. `audit-context` produced `name` + `description` metadata cost per skill.
2. 80 sessions were exported and parsed:
   - 74 eval sessions from `project/measurements/*.jsonl`;
   - 7 recent sessions in the `agent-kit` project;
   - the current session was skipped.
3. Usage was counted from:
   - `skill` tool calls with an `id`;
   - `read` calls whose path matched `/skills/<id>/SKILL.md` or
     `.agents/skills/<id>/SKILL.md`;
   - shell commands that referenced a skill path.
4. Results were joined with the metadata cost.

## 3. Findings

### 3.1 Usage in the sample

| Metric | Value |
|---|---:|
| Skills discovered | 329 |
| Sessions scanned | 80 |
| Skills used at least once | **1** |
| Skills unused in the sample | **328** |
| Skill-tool calls | 2 |
| Direct `SKILL.md` reads | 0 |
| Shell reads of skill paths | 7 |
| Metadata of used skills | 161 |
| Metadata of unused skills | **29,301** |

The only used skill was `impeccable` (2 tool calls + 7 shell reads), in a design
session.

**Important exception:** the 11 skills that were previously inlined in
`instructions` were active by construction. Their zero tool-call count is not
evidence of non-use. They are treated as core, not as unused.

### 3.2 Most expensive unused skills

The 15 highest metadata costs with no observed use:

| Skill | Metadata tokens |
|---|---:|
| `intent-driven-development` | 163 |
| `flox-environments` | 159 |
| `tinystruct-patterns` | 159 |
| `parallel-execution-optimizer` | 150 |
| `benchmark-methodology` | 144 |
| `plan-orchestrate` | 144 |
| `customs-trade-compliance` | 143 |
| `short-video-distribution` | 141 |
| `recursive-decision-ledger` | 140 |
| `production-scheduling` | 139 |
| `browser-qa` | 138 |
| `living-docs-governance` | 138 |
| `agent-architecture-audit` | 137 |
| `terminal-opener` | 135 |
| `ito-baskets` | 134 |

### 3.3 Largest family clusters

| Family prefix | Skills | Metadata tokens | Used |
|---|---:|---:|---:|
| `agent-*` | 9 | 817 | 0 |
| `scientific-*` | 6 | 544 | 0 |
| `orch-*` | 6 | 488 | 0 |
| `homelab-*` | 5 | 484 | 0 |
| `ito-*` | 4 | 460 | 0 |
| `healthcare-*` | 4 | 425 | 0 |
| `django-*` | 5 | 389 | 0 |
| `kotlin-*` | 5 | 384 | 0 |
| `quarkus-*` | 4 | 380 | 0 |
| `react-*` | 4 | 369 | 0 |

These are coherent domain packs. They are reasonable to keep in a library; they
are expensive to keep in every project's always-on metadata.

## 4. Interpretation

The global skills path is functioning as a **library**, not as a **working set**.
That is the mismatch. The cost is not that the skills are bad; it is that all 329
descriptions are sent on every turn, including in projects that will never use
most of them.

Do not delete the library. Move it out of the always-on path and expose a small
working set globally, plus project-specific skills on demand.

## 5. Proposed portfolio

### 5.1 Global working set (22 skills, ~1,981 tokens)

The 11 previously inlined skills (metadata total 860) plus 11 generalists:

| Skill | Metadata tokens |
|---|---:|
| `tdd-workflow` | 84 |
| `security-review` | 55 |
| `coding-standards` | 80 |
| `frontend-patterns` | 64 |
| `frontend-slides` | 91 |
| `backend-patterns` | 72 |
| `e2e-testing` | 66 |
| `verification-loop` | 90 |
| `api-design` | 75 |
| `strategic-compact` | 71 |
| `eval-harness` | 112 |
| `impeccable` | 161 |
| `architecture-decision-records` | 100 |
| `documentation-lookup` | 67 |
| `github-ops` | 92 |
| `security-scan` | 94 |
| `test-collaboration` | 128 |
| `skill-scout` | 53 |
| `config-gc` | 114 |
| `typescript-patterns` | 104 |
| `python-patterns` | 70 |
| `browser-qa` | 138 |

**Total: 1,981 tokens**, versus 29,462 for the full set. That is a **27,481-token
reduction (93%)** in skill metadata.

**Note:** `impeccable` is a third-party host skill (Apache 2.0). Including it in
the working set is a host configuration choice, not a package dependency. The
same applies to every skill listed here: this is a host working set, not an
agent-kit bundle.

This is a starting point, not a verdict. The user can remove any generalist that
does not match the work.

### 5.2 Library (307 skills, ~27,481 tokens)

Move the full set to a non-discovered directory, for example:

```text
~/.config/opencode/skill-library/   # all 329 skills, not loaded
~/.config/opencode/skills/          # symlinks to the 22 global skills
```

`skills.paths` keeps pointing to `~/.config/opencode/skills`. The library is
invisible to OpenCode, so its metadata is not sent.

### 5.3 Per-project skills

For a project that needs a domain pack, expose only that pack:

```text
my-project/.opencode/skills/django-patterns -> ~/.config/opencode/skill-library/django-patterns
```

OpenCode discovers `.opencode/skills/` automatically. This keeps the global
working set small while preserving access to all 329 skills.

## 6. Expected result

| Metric | Current | Proposed |
|---|---:|---:|
| Instructions | 2,188 | 2,188 |
| Skill metadata | 29,462 | **1,981** |
| Always-on total | ~31,650 | **~4,169** |
| Reduction vs current | — | **−27,481 (−86.8%)** |
| Reduction vs pre-patch | 65,410 → 4,169 | **−61,241 (−93.6%)** |

The estimate uses `ceil(chars / 3.8)`, not a provider tokenizer. The real number
must be confirmed with `audit-context` and a model run.

## 7. Risks and caveats

1. **Sample bias.** 74 short eval fixtures and 7 recent sessions do not represent
   every project. Zero use is not proof of uselessness.
2. **Formerly inlined skills.** The 11 are core by design, not by usage. After the
   host patch they must be invoked explicitly; watch whether triggers fire.
3. **Project-specific work.** Domain packs (`django-*`, `kotlin-*`, `healthcare-*`)
   may be essential in other repositories. The library preserves them.
4. **Symlinks.** ECC updates and path changes must not break the links. The
   operation is reversible: move the library back and remove the links.
5. **Discovery semantics.** Confirm that OpenCode loads `.opencode/skills/` and
   that `skills.paths` entries combine as expected on the installed version.
6. **No deletion.** Nothing should be deleted; only moved and linked.

## 8. Decision required

The portfolio change is a host-configuration change, like the `instructions`
patch. It requires approval and a backup. Recommended sequence:

1. Back up `~/.config/opencode/skills` (or copy it to `skill-library`).
2. Create the 22 symlinks in a new `skills/` directory.
3. `audit-context`: expect metadata ~1,981.
4. Restart OpenCode.
5. Run one skill-invocation probe and then the cache-aware A/B.

## 9. Reproduction

```bash
npm run audit:context -- --json > /tmp/host-audit.json
node /tmp/audit-skill-portfolio.mjs   # local script used for this audit
```

The full per-skill data is in `project/measurements/host-skill-portfolio-audit.json`
and `.csv`. The raw session exports are local and unversioned.
