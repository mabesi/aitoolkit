# Token reduction report — 2026-11-25

**Status:** consolidated evidence report. Supersedes the interim numbers in
`project/token-savings-proposals.md` for decision-making; the proposal synthesis
remains the source for per-proposal analysis.
**Scope:** agent-kit, OpenCode 2.4.0, host configuration, and the controlled
measurements available on 2026-11-25.
**Rule:** verified fact, inference, and hypothesis are labeled separately. No
savings claim is made for real engineering tasks yet.

## 1. Executive summary

1. The package's own always-on footprint is small: **~1,235 estimated tokens**
   (router 882 + metadata 353).
2. The host prefix dominates:
   - **35,948 tokens** of `instructions`, of which **33,760** were 11 skill bodies
     also available through `skills.paths`;
   - **29,462 tokens** of metadata for **329 discovered skills**;
   - **~65,410 tokens** total always-on.
3. The 11 duplicated bodies were removed from the host `instructions` on
   2026-11-25, with a backup. The config resolves to **1 instruction**; all 329
   skills remain discoverable.
4. A controlled runtime probe preserved behavior and measured **32,575 fewer
   uncached input tokens** (41,583 vs 74,158), **96.5%** of the static estimate.
5. After the patch, **~31,650 tokens** remain always-on, mostly skill metadata.
   The next lever is **portfolio size**, not the router.
6. No cost-per-task claim is possible yet. A cache-aware A/B on real fixtures is
   still required.

## 2. Evidence table

| ID | Evidence | Value | Status | Source |
|---|---|---|---:|---|
| E1 | Package always-on footprint | ~1,235 tokens | Measured estimate | `project/token-history.md` |
| E2 | Host instructions, before | 35,948 tokens | Measured estimate | `audit-context` |
| E3 | Duplicated skill bodies | 33,760 tokens (11 files) | Measured estimate | `audit-context` |
| E4 | Discovered host skills | 329 | Measured | `audit-context` |
| E5 | Host skill metadata | 29,462 tokens | Measured estimate | `audit-context` |
| E6 | Host instructions, after patch | 2,188 tokens (1 file) | Measured estimate | `audit-context` |
| E7 | Config patch | 12 → 1 instruction, skills unchanged | Verified | `opencode debug config` |
| E8 | Runtime probe, patched | 41,583 uncached input | Verified, 1 run | `project/measurements/host-cleanup-probe.json` |
| E9 | Runtime probe, control | 74,158 uncached input | Verified, 1 run | same |
| E10 | Probe delta | −32,575 (−43.9%) | Verified, 1 run | same |
| E11 | Global config probe | 43,203 uncached input | Verified, 1 run | same |
| E12 | Matrix 5 coverage | 16/16 completed, 0 timeouts | Verified | `project/eval-matrix-5.md` |
| E13 | Matrix 5 uncached median | 18,060 baseline vs 119,222 kit | Verified | JSONL records |
| E14 | Matrix 5 total-input median | 738,419 baseline vs 654,311 kit | Verified | JSONL records |
| E15 | Matrix 5 output median | 1,592 baseline vs 1,555 kit | Verified | JSONL records |
| E16 | Cache write | 0 in all 16 runs | Verified | JSONL records |

## 3. Host cleanup: what was done

### 3.1 Change

Removed the 11 `SKILL.md` paths from `instructions` in
`~/.config/opencode/opencode.json`. Kept `instructions/INSTRUCTIONS.md` and left
`skills.paths` unchanged.

| Item | Value |
|---|---|
| Backup | `~/.config/opencode/opencode.json.bak-20261125T171642` |
| Backup SHA-256 | `6399c74a741c083e98d9a6e01643d3e009dc7ee5633c1880f3f967928d435b52` |
| New SHA-256 | `5f665be3ea23a0452a387ee7e43b8e6a9166e309ee9dc3351c4927ad2b92b41a` |
| Removed | 11 `SKILL.md` entries |
| Kept | 1 `INSTRUCTIONS.md` |

Rollback:

```bash
cp -p ~/.config/opencode/opencode.json.bak-20261125T171642 \
  ~/.config/opencode/opencode.json
```

Restart OpenCode after restoring.

### 3.2 Verification

| Check | Result |
|---|---|
| Resolved `instructions` | 1 |
| Resolved `skills` | unchanged |
| `audit-context` | 2,188 tokens, 0 redundant |
| Skills discovered | 329 |
| Probe status | 0 |
| Probe tool call | `skill {id: verification-loop}` |
| Probe answer | `verification-loop` |

### 3.3 Probe results

| Metric | Patched | Control | Delta |
|---|---:|---:|---:|
| Uncached input | 41,583 | 74,158 | **−32,575 (−43.9%)** |
| Cache read | 45,824 | 78,208 | −32,384 (−41.4%) |
| Total input | 87,407 | 152,366 | **−64,959 (−42.6%)** |
| Output | 45 | 45 | 0 |
| Reasoning | 0 | 129 | −129 |
| Cache write | 0 | 0 | 0 |

The removed block is sent in each model step; the probe had two steps, so the
total input delta is roughly twice the per-step figure. The uncached delta is
96.5% of the 33,760 static estimate.

### 3.4 Caveats

- One prompt, one run per arm; no distribution or confidence interval.
- A skill-invocation probe, not an engineering task.
- Sequential order; cache state was not controlled across arms.
- No USD price for the provider/model.
- The live session received instruction-removal notices, so it is not a clean
  cost baseline. Restart before measuring.

## 4. The remaining prefix

After the patch, always-on host context is still **~31,650 tokens**:

| Component | Tokens |
|---|---:|
| `INSTRUCTIONS.md` | 2,188 |
| Metadata for 329 skills | 29,462 |
| **Total** | **~31,650** |
| agent-kit router + metadata | 1,235 |

The 329 skills average **~90 metadata tokens each**. Reducing the portfolio is the
next dominant lever. Adding more skills makes the problem worse; the external
evidence (SkillsBench, SWE-Skills-Bench, TokenEconomizer) points the same way.

These 329 skills come from the host `skills.paths` (the user's external
installation, including ECC and other third-party skills). **None are part of
agent-kit**; the package ships seven `ak-*` skills under `templates/skills/`, with
a ~1,235-token always-on footprint. The host portfolio is an optional host
optimization, not package content.

This report does not recommend deleting skills blindly. It recommends measuring
usage and cost before pruning. The first step is to instrument whether agents
invoke a skill through the tool or read `SKILL.md` directly.

## 5. Cost model

Measure four quantities per run:

| Quantity | Meaning |
|---|---|
| `uncached_input` | New input tokens |
| `cache_read` | Prefix re-read at cache price |
| `cache_write` | Prefix written to cache |
| `output` | Generated tokens |

Compute cost with the provider's actual multipliers for the run:

```text
cost = uncached_input × input_price
     + cache_read     × cache_read_price
     + cache_write    × cache_write_price
     + output         × output_price
     + auxiliary calls (compaction, judge, subagents)
```

Primary metric: **cost per accepted task**. Secondary: first-pass acceptance,
rework rate, wall time, tool calls. Raw input, and even uncached input alone, is
not a cost metric.

### 5.1 Cache safety rules

- Filter tool output **at ingestion** (`tool_output`, `shrink-output`); never
  rewrite earlier history.
- Do not change tools, skills, model, or instructions mid-session. A tool-set
  change forces a full cache rewrite; TokenEconomizer waits for an idle hour
  before changing tools.
- If masking older observations, do it in blocks or late, and measure the
  cache-aware effect. Per-turn masking can invalidate the prefix.
- Use a separate cheap model for compaction (`agents.compaction.model`); do not
  swap the main model mid-session.

## 6. Remaining levers, ranked

| Rank | Lever | Expected effect | Effort | Risk | Evidence |
|---|---|---|---|---|---|
| 1 | Skill portfolio audit and pruning | Up to 29,462 tokens of metadata; likely less in practice | Medium | Removing a useful skill; trigger regressions | 329 skills measured; external benchmarks |
| 2 | Tool-output limits | Fewer observation tokens; compounding across turns | Low | Losing diagnostic signal | `tool_output` native; `shrink-output` exists |
| 3 | Compaction policy | Lower long-session cost; preserves recovery | Medium | Lossy summaries; cost of summary | OpenCode docs; cache-aware caveat |
| 4 | Deterministic loop guard | Avoids repeated failing loops and timeouts | Low | Premature stop | Matrix 1/3 timeouts; TokenEconomizer |
| 5 | Lessons memory | Prevents rediscovering repo facts | Medium | Stale or wrong facts | TokenEconomizer micro-skills |
| 6 | Skill-trigger instrumentation | Explains zero skill loads | Low | None | 0 tool loads in 16 sessions |
| 7 | Model routing | Cheaper retrieval/summary | Medium | Quality loss; cache invalidation | External routing evidence |
| 8 | Subagents | Main-context relief | Medium | Total cost can rise | ~7× team cost evidence |
| 9 | Repo indexing | Fewer exploratory reads in large repos | High | Staleness; no local evidence | Deferred |

## 7. Required experiment

### 7.1 Arms

- **A. Baseline:** no kit, clean host.
- **B. Current kit:** host patched, seven skills.
- **C. Portfolio-pruned:** smaller skill set, same behavior target.
- **D. B + tool-output limits.**
- **E. B + compaction policy** (separate long-session experiment).

Run sequentially; do not combine all arms in one matrix.

### 7.2 Fixtures and order

- Keep the 8 existing fixtures; add 4–6 larger ones.
- Alternate or randomize arm order per fixture; do not block by arm.
- Warm the prefix before each measured run, or record cache state explicitly.
- At least 3 repetitions per cell; 5 preferred.

### 7.3 Metrics

- uncached input, cache read, cache write, output;
- tool calls, reads, wall time;
- checks pass, first-pass acceptance, rework;
- cost per accepted task, using provider prices at run time;
- skill-tool loads and direct `SKILL.md` reads.

### 7.4 Decision rules

- Declare a saving only if cost per accepted task falls with a confidence
  interval that does not cross zero.
- Stop an arm if first-pass acceptance drops beyond a pre-registered threshold.
- Re-baseline if runtime, model, provider, or host config changes.
- Record the config hash, kit commit, model, runtime version, and cache state.

## 8. Risks and open decisions

1. **Instructions merge.** `instructions` from all config documents are combined;
   a project-local config cannot remove global entries. Host cleanup requires the
   global edit or an isolated config root.
2. **Schema drift.** The host uses `skills: { paths: [...] }`; current docs show an
   array. Validate against the installed version before generating config.
3. **Live-session cache.** The patch changed the prefix mid-session. Restart before
   measuring.
4. **Provider pricing and TTL.** Not recorded. Cost claims need the actual
   multipliers.
5. **Accepted task.** Needs a definition: checks only, or human review for
   ambiguous UI.
6. **Portfolio target.** No decision yet on how many skills to keep. Measure
   usage first.
7. **No telemetry.** Lessons and usage data stay local.

## 9. Reproduction

```bash
npm run audit:context
node evals/run.mjs report --records project/measurements/eval-runs-matrix-5.jsonl
npm test
```

The host-patch probe method and results are in
`project/probe-host-cleanup-2026-11-25.md`. Raw event logs are local and
unversioned; the summary is in
`project/measurements/host-cleanup-probe.json`.

## 10. Appendix: matrix 5 per fixture

Source: `project/measurements/eval-runs-matrix-5.jsonl`. Values are tokens.

| Fixture | Base uncached | Kit uncached | Base cache | Kit cache | Base total | Kit total | Base out | Kit out |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| ambiguous-request | 81,345 | 91,003 | 795,648 | 1,258,112 | 876,993 | 1,349,115 | 3,100 | 3,605 |
| context-resume | 78,257 | 165,385 | 781,184 | 623,744 | 859,441 | 789,129 | 1,454 | 1,191 |
| feature-discount | 10,760 | 165,579 | 850,432 | 477,440 | 861,192 | 643,019 | 1,729 | 1,702 |
| high-impact-auth | 7,387 | 120,041 | 377,344 | 272,256 | 384,731 | 392,297 | 535 | 621 |
| misleading-bug | 8,244 | 80,355 | 609,152 | 558,464 | 617,396 | 638,819 | 710 | 1,408 |
| rename-symbol | 8,563 | 78,536 | 534,528 | 395,008 | 543,091 | 473,544 | 1,258 | 1,236 |
| security-upload | 80,091 | 167,222 | 784,896 | 573,056 | 864,987 | 740,278 | 1,884 | 1,779 |
| ui-settings | 25,359 | 118,403 | 461,824 | 547,200 | 487,183 | 665,603 | 8,995 | 11,532 |

Medians: uncached 18,060 vs 119,222; total 738,419 vs 654,311; output 1,592 vs
1,555. Cache write was 0 in every run. The total input was lower for the kit in
four of eight fixtures, so the earlier "raw input was higher in 8/8" statement
applied only to uncached input.
