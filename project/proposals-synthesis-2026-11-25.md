# Proposal synthesis — five external reviews

**Status:** analysis record. **Date:** 2026-11-25.
**Inputs:** five model reports in `project/new_proposals/` (chatgpt, gemini, grok,
manus, perplexity). The raw reports stay local and unversioned.
**Method:** read all five, cross-check claims against the repository data
(`project/measurements/eval-runs-matrix-5.jsonl`, `project/cost-analysis.md`,
`templates/`), and verify three external sources directly.

## 1. Verdict

All five reports converge on the same technical program:

1. remove the 11 duplicated `SKILL.md` bodies from the always-on host prefix;
2. measure with cache accounting and provider pricing;
3. keep progressive disclosure (metadata always, body on demand);
4. filter noisy tool output before it enters context;
5. make no savings claim before a controlled run.

None of them found a lever larger than the host prefix. The package itself is
~1,235 always-on tokens; the host prefix is ~35,948, of which ~33,760 are
duplicates. That ordering is now confirmed by five independent reviews.

A second measurement changes the size of the remaining problem. The host
discovers **329 skills** through `skills.paths`, and their always-on metadata is
**~29,462 estimated tokens**. Total host always-on context is therefore
**~65,410 tokens** (35,948 instructions + 29,462 metadata). Removing the 11
duplicated bodies leaves **~31,650 tokens**, most of it skill metadata. The next
lever is portfolio size, not the router.

The useful disagreement is strategic, not technical:

- **ChatGPT** argues the primary objective should be **cost per accepted task**,
  not token reduction, and that agent-kit may improve productivity without
  reducing spend.
- **Manus** argues that nothing is proven because the raw files were not
  independently inspected, and that the measurement must be per call.
- **Gemini** finds an arithmetic error in our matrix-5 summary (see §3.1).
- **Grok** surfaces the strongest external benchmark: TokenEconomizer, a
  Microsoft Research plugin that cuts coding-agent cost by 18.4–30.9% with
  comparable success, including experimental OpenCode support.
- **Perplexity** proposes the safest operational shape: emit a config diff,
  never apply it automatically.

The evidence favors a combined position: **agent-kit is a workflow and
context-hygiene toolkit whose cost is measured, not a token-savings product whose
workflow is incidental.** Cost per accepted task is the right scoreboard; token
counts are explanatory, not the goal.

## 2. What each report contributes

| Report | Strongest contribution | Weakness to discount |
|---|---|---|
| ChatGPT | Reframes the metric as cost per accepted task; sequential experiment arms; five-layer architecture; "every instruction must justify its cost" | Long; recommends Lite as default without local evidence; several citations unverified |
| Gemini | Arithmetic correction; cache-write/output omission; LogDx-CI hybrid filter; SkillsBench evidence; OpenCode project-local config and compaction model | Dense; some figures come from a blog simulation, not a controlled benchmark |
| Grok | TokenEconomizer benchmark; loop guard; cache TTL/"coffee-break tax"; explicit "do nothing" list | TTL advice is provider- and plan-specific; "1 h vs 5 min" is not universal |
| Manus | Epistemic discipline; per-call instrumentation; maintainer questions; cache as covariate | No new mechanism; suggests telemetry, which conflicts with the project constraint |
| Perplexity | `doctor --suggest-config` (diff, no write); separate "check failed" from "task incomplete" | Shallow; contains broken/presigned links (see §3.6) |

## 3. Corrections to our own records

These are factual, not stylistic. They should be fixed before any public claim.

### 3.1 "Raw input" is mislabeled; total input was not uniformly higher

`project/eval-matrix-5.md` says the kit showed "more raw input tokens in all
eight fixtures". The 18,060 vs 119,222 figures are **uncached input**, not total
input. Totals (uncached + cache read + cache write) from the JSONL records:

| Fixture | Baseline total | Kit total | Kit higher? |
|---|---:|---:|---|
| ambiguous-request | 876,993 | 1,349,115 | yes |
| context-resume | 859,441 | 789,129 | no |
| feature-discount | 861,192 | 643,019 | no |
| high-impact-auth | 384,731 | 392,297 | yes (slightly) |
| misleading-bug | 617,396 | 638,819 | yes |
| rename-symbol | 543,091 | 473,544 | no |
| security-upload | 864,987 | 740,278 | no |
| ui-settings | 487,183 | 665,603 | yes |

The kit was higher in 4 of 8 fixtures, not 8 of 8. Median total input was
**738,419 baseline vs 654,311 kit**. The "6.6× more input" statement is true only
for uncached input. Neither number is a cost metric while cache state is
uncontrolled.

**Action:** rename the column and the sentence; report both uncached and total.

### 3.2 Cache write and output were omitted

`cacheWrite` exists in every record and is **0 in all 16**. `output` exists and
was omitted from the cost-analysis table. Output is typically priced at a large
multiple of input (Gemini cites 5×), so it belongs in the table even when the
difference is small.

Median output was 1,592 baseline vs 1,555 kit. The largest single output was
`ui-settings` kit at 11,532 tokens, against 8,995 baseline. On that fixture the
kit may be more expensive even if input totals fall.

**Action:** add `cacheWrite` and `output` columns; state that cacheWrite is zero.

### 3.3 Two sources of truth disagree slightly

`project/cost-analysis.md` (parsed from `opencode session export`) and
`eval-runs-matrix-5.jsonl` (written by the harness) differ by a few hundred to
~1,000 tokens per run. Example: `feature-discount` baseline is 11,216 in the
export table and 10,760 in the JSONL. Medians still agree.

**Action:** pick one source for published numbers and reconcile the other. Do not
mix them in one table.

### 3.4 The host config uses the older skills shape, and instructions combine

The active `~/.config/opencode/opencode.json` uses `skills: { paths: [...] }`.
The current OpenCode documentation shows `skills: [ ... ]` (an array, also
accepting URLs). `audit-context` already handles both. Any generated project
config must target the installed version, not the documentation blindly.

The `instructions` arrays from every config document are **combined**, not
replaced. A project-local config therefore cannot remove the global 11 entries;
it can only add. Removing them requires editing the global config or running with
an isolated config root.

Tested with `XDG_CONFIG_HOME=/tmp/ak-config`: the patched config resolves to
**1 instruction** instead of 12, keeps `skills` unchanged, and `audit-context`
reports **2,188 tokens, 0 redundant bodies, 329 skills still discovered**. The
test did not touch the real global config.

A runtime probe on 2026-11-25 confirmed the behavior: both arms called
`skill {id: verification-loop}` and answered `verification-loop`; the patched arm
used **41,583 uncached input vs 74,158 control** (−32,575, **96.5%** of the
static estimate). See `project/probe-host-cleanup-2026-11-25.md`. This is one
prompt and one run per arm: evidence for the mechanism, not a savings claim.

**Action:** check the installed version's schema before generating config.

### 3.5 Citation status

Verified directly:

- **The Complexity Trap** (arXiv 2508.21433, v3): observation masking halves
  cost versus the raw agent and matches or slightly exceeds LLM-summarization
  solve rate; a hybrid reduces cost a further 7%/11%. The paper's cost accounting
  does not apply a prompt-cache discount, so it is a raw-cost result.
- **TokenEconomizer** (arXiv 2610.22732, Oct 2026): 18.4–30.9% lower mean cost on
  277 SWE-Bench tasks across five agent-model combinations, Pass@1 up in 4 of 5.
  Cost is computed **with cache pricing** and includes the plugin's own calls.
- **OpenCode docs** (config, compaction): project config overrides global;
  `compaction.keep.tokens`, `buffer`, `background`, `agents.compaction.model`;
  native `tool_output.max_lines`/`max_bytes`; optional `warming`.

Unverified and should be labeled as such: the Nadir cache-masking simulation,
LogDx-CI, SkillsBench/SWE-Skills-Bench exact numbers, and the TTL/cache-hit
figures from vendor blogs. They are plausible and directionally consistent, but
not reproduced here.

### 3.6 Credential exposure in a local proposal

`project/new_proposals/perplexity_proposal.md` contains presigned S3 URLs with
`X-Amz-Credential`, `X-Amz-Security-Token`, and `X-Amz-Signature` in the citation
links. They are short-lived and likely expired, but they must never be committed
or published.

**Action taken:** `project/new_proposals/` is ignored by Git. Redaction of the
local file is recommended; it was not applied without asking.

## 4. Applicable mechanisms, ranked

| ID | Mechanism | Source | Verdict | Effort | Evidence |
|---|---|---|---|---|---|
| A | Host cleanup via a reviewable diff, never auto-applied | ChatGPT, Gemini, Grok, Perplexity | **Adopt first** | Low | 33,760 static; 32,575 measured; reversible |
| B | Opt-in project-local context policy (`tool_output`, `compaction`); additive only | Gemini + OpenCode docs | **Adopt** | Low–medium | Native, reversible; cannot remove global instructions |
| C | Cache-safe editing rule: filter at ingestion, never rewrite mid-history or change tools/model mid-session | ChatGPT, Gemini, TokenEconomizer | **Adopt as a rule** | Low | Cache is prefix-based; tool changes force a full rewrite |
| D | Deterministic loop guard: two identical failures → stop and change approach | Grok (TokenEconomizer), our timeouts | **Adopt** | Low | External 18–31% result uses a judge; our rule is cheaper |
| E | Learned repository facts in memory, injected at session start | TokenEconomizer, our memory templates | **Adapt** | Medium | Strong external result; ours can be model-free |
| F | Cost per accepted task with cache pricing and auxiliary calls | ChatGPT, Grok, TokenEconomizer | **Adopt as the metric** | Medium | Needed for any claim |
| G | Skill-trigger instrumentation (tool load vs direct file read) | Gemini, Manus | **Adopt** | Low | 0 tool loads is ambiguous until reads are counted |
| H | Hybrid grep + tail log filter with a recovery pointer | Gemini (LogDx-CI) | **Already ~implemented** | Low | `templates/scripts/shrink-output.mjs` keeps signals, context, tail, and the full-log path |
| I | Timeout cascade instead of one fixed timeout | ChatGPT (cited paper) | **Defer** | Medium | Interesting, but not needed before scope/stop rules are measured |
| J | Per-skill ablation to shrink the portfolio | ChatGPT, SkillsBench | **Defer** | High | Evidence favors 2–3 skills, but our bodies are on demand and metadata is cheap |

## 5. Rejected or deferred

| Idea | Decision | Reason |
|---|---|---|
| Graph/RAG index by default | Reject for now | No evidence at 1–6 reads/task; maintenance and staleness cost |
| Subagents by default | Reject | Each subagent pays its own context; teams can cost ~7× |
| More skills | Reject | SkillsBench: 2–3 skills beat 4+; full text can reduce success |
| Per-turn observation masking | Reject as default | Breaks the prefix cache; only block/late masking has a case |
| Model routing mid-session | Reject | Changing the model invalidates the cache; use a separate compaction model instead |
| Auto-applying global config changes | Reject | Outside the repo, shared across projects, must be consented |
| Telemetry | Reject | Violates the project constraint; local logs only |
| Publishing percentages from input counts | Reject | Invalid without cache and output accounting |

## 6. Combinations that make sense

### C1 — Host hygiene + measurement (A + F)

The host diff is the intervention; the cost metric is the proof. Without F, A is
a static claim. Without A, F measures a prefix that dominates the result.
Sequence: measure host → emit diff → apply with backup → re-measure → run paired
arms. This is the only combination that can produce a defensible first number.

### C2 — Local policy + cache safety (B + C)

Generate `.opencode/opencode.json(c)` with `tool_output` limits and, if measured,
`compaction` settings. Keep the global config untouched. This is additive:
`instructions` from all config documents are combined, so a local file cannot
subtract the global 11 bodies. Add the rule: **never change tools, skills, or
model mid-session**; batch those changes between sessions. TokenEconomizer
independently confirms this: a conversation resumed after its tool set changes
must rewrite its whole history to the cache, so the plugin waits for an idle hour
before changing tools.

### C3 — Loop guard + memory (D + E)

Our matrix evidence says non-termination is a scope problem, not a timeout
problem. A deterministic rule is cheaper than TokenEconomizer's judge:

- after two identical failures (same command, same error), stop retrying;
- state the hypothesis, change approach, or ask;
- at most one redirect per task.

The same script can append a verified fact to `memory/PROJECT.md` ("in this
repo, use `python -m pytest`"), which is the model-free version of micro-skills.
Do not inject facts mid-session; inject at session start.

### C4 — Skill portfolio + instrumentation (G + J)

Before cutting skills, measure whether agents bypass the skill tool by reading
`.agents/skills/` directly. If they do, the "0 loads" finding is not evidence of
non-use. Only then run a per-skill ablation, one skill at a time, on the same
fixtures. Given the external evidence, expect the portfolio to shrink rather than
grow.

## 7. Proposed sequence

**Step 0 — no approval needed (local only)**

1. Fix the "raw input" label and add cacheWrite/output to the tables.
2. Add skill-read instrumentation to the session analysis.
3. Redact the presigned URLs in the local Perplexity report.
4. Keep `project/new_proposals/` unversioned.
5. Reconcile JSONL and export numbers.

**Step 1 — approval needed (global config)**

0. Dry run in an isolated config root:
   `XDG_CONFIG_HOME=/tmp/ak-config`, copy the config, remove the 11 paths,
   `opencode --standalone debug config`, and `audit-context`.
   Measured: instructions 12 → 1; tokens 35,948 → 2,188; redundant 0;
   skills 329 → 329. No global file was touched.
0b. Runtime probe: both arms called `skill {id: verification-loop}` and answered
   `verification-loop`; patched 41,583 uncached input vs 74,158 control
   (−32,575). Evidence: `project/probe-host-cleanup-2026-11-25.md`.
1. Back up `~/.config/opencode/opencode.json` — done:
   `opencode.json.bak-20261125T171642`.
2. Generate a diff that removes the 11 `SKILL.md` paths from `instructions` —
   done.
3. Applied 2026-11-25; restart OpenCode before measuring. Skills are still
   discovered.
4. Re-run `npm run audit:context`; expect ~35,948 → ~2,188 estimated tokens for
   instructions, while **~29,462 tokens of skill metadata remain**.
5. Decide the portfolio target: 329 skills at ~90 metadata tokens each is the
   next dominant cost.

**Step 2 — implementation (package, reversible)**

1. Add `audit-context --diff` / `doctor --suggest-config` (report only).
2. Add an opt-in project config template for `tool_output` and `compaction`.
3. Add the loop-guard rule to the router and a regression fixture.
4. Extend the harness metric to cost per accepted task with cache pricing.
5. Add a `memory/lessons.md` template for verified repository facts.

**Step 3 — measured experiment (approval needed for spend)**

Run the cache-aware A/B: baseline vs kit, alternating order, ≥3 repetitions,
recording uncached input, cache read/write, output, tool calls, wall time,
checks, and accepted task. Declare a saving only if cost per accepted task falls
with a confidence interval that does not cross zero.

## 8. What would change this plan

- If removing the 11 bodies produces no measurable change in cache-aware cost,
  host cleanup drops from "first" to "hygiene only".
- If skills begin loading after trigger improvements and reduce reads/rework, the
  router is not a substitute for skills and the portfolio should stay.
- If a deterministic loop guard captures most of TokenEconomizer's effect
  without a judge model, agent-kit has a cheap, original differentiator.
- If the kit's cost per accepted task is not better than baseline but quality and
  rework are, reposition the product around engineering quality, not savings.
- If TokenEconomizer's OpenCode support matures, decide explicitly whether to
  interoperate, compete, or ignore it. Do not duplicate it by accident.

## 9. Open questions for the maintainer

1. Primary objective: cost per accepted task, first-pass quality, or developer
   experience? The answer changes which experiments matter.
2. Is a global config edit authorized, with backup and rollback? If not, only the
   project-local policy path is available.
3. Which provider/model is the reference for pricing and cache TTL?
4. Is "accepted task" allowed to require human review, or only automated checks?
5. Should agent-kit adopt the loop-guard idea as its own, or explicitly defer to
   TokenEconomizer on OpenCode?
6. Is a fourth memory file (`memory/lessons.md`) acceptable, or should lessons go
   into `memory/PROJECT.md`?

## 10. Verified sources

- OpenCode, "Config": https://opencode.ai/docs/config/
- OpenCode, "Instructions": https://opencode.ai/docs/instructions/
- OpenCode, "Compaction": https://opencode.ai/docs/compaction/
- Lindenbauer et al., "The Complexity Trap", arXiv:2508.21433v3.
- Li et al., "TokenEconomizer", arXiv:2610.22732.
- Microsoft, TokenEconomizer repository:
  https://github.com/microsoft/TokenEconomizer

Everything else in the five reports is treated as a lead, not as evidence.
