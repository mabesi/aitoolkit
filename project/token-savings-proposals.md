# Token savings proposals

Status: research and proposals. No savings claim is made. Every proposal below
includes how to measure it and what could invalidate it.

Date: 2026-11-25.

## 1. What our own data says

- 74 recorded model runs across five matrices.
- Final coverage: 16/16 completed, zero timeouts, all checks passing.
- Session export: **zero skill-tool loads**; read and tool counts are comparable
  between baseline and kit.
- Raw input was higher for the kit in 8/8 coverage fixtures, but the gap is
  dominated by prompt-cache misses, not by extra content (`project/cost-analysis.md`).
- The agent-kit deterministic footprint is small: router 882 + skill metadata 353
  estimated tokens.

### Measured by `audit-context` (2026-11-25)

```bash
npm run audit:context -- --config ~/.config/opencode/opencode.json
```

Result:

| Item | Value |
|---|---:|
| Host always-on characters | 136,577 |
| Host always-on estimated tokens | **35,948** |
| Redundant skill bodies | **11** |
| Redundant estimated tokens | **33,760** |
| Project `AGENTS.md` | 2,115 |
| Project router (installed) | 0 in this checkout |

Eleven `SKILL.md` files are listed both in `instructions` and under
`skills.paths`. They are paid every turn and again if loaded as skills.

### The largest measured overhead is the host configuration

The active OpenCode config lists **12 files as always-on `instructions`**:

| File | Characters |
|---|---:|
| `INSTRUCTIONS.md` | 8,314 |
| 11 full `SKILL.md` bodies | 128,263 |
| **Total** | **136,577** |

At `chars / 3.8`, that is about **35,900 estimated tokens of fixed prefix per
turn**. Eleven of the twelve are skill bodies that are also available through
`skills.paths`. They are being paid twice: once in the prefix, and again if the
skill is ever loaded.

This is the single biggest, cheapest, most reversible lever in the project. It is
larger than every agent-kit template combined by an order of magnitude.

## 2. Ranked proposals

| # | Proposal | Mechanism | Expected direction | Effort | Risk | How to measure |
|---|---|---|---|---|---|---|
| P0 | Cache-aware measurement | Record cached/uncached input, alternate arms, warm prefix | Makes any claim valid | Low | None | `project/cost-experiment-plan.md` |
| P1 | Remove inlined skill bodies | Keep a short router; let skills load on demand | ~33.7k fewer prefix tokens/turn | Low | Skill discovery/trigger regression | Static chars + cache-aware A/B |
| P2 | Context audit and budget | `agent-kit audit-context` (implemented as `scripts/audit-context.mjs`) / `doctor --context` | Prevents regressions; finds waste | Medium | False positives | Compare audit before/after |
| P3 | Compaction policy | Tune `compaction.keep.tokens`, `buffer`, `background`, summary model; manual compact at boundaries | Less long-session context | Medium | Lossy summaries | Task success + tokens at fixed turn counts |
| P4 | Enforce log compression | Hook/plugin or project alias wraps test/build/lint with `shrink-output` | Smaller tool results | Medium | Filtering hides evidence | Raw vs filtered tokens; failure diagnosis |
| P5 | Prompt-cache hygiene | Stable model/effort/tools/instructions; manual compact at pauses; avoid mid-task switches | Fewer cache misses | Low | None | Cache read/write ratio |
| P6 | Lite mode | Router-only or reduced skill set for Direct/Planned | Lower ceremony and prefix | Medium | Behavior regression | A/B on Direct/Planned fixtures |
| P7 | Model routing | Cheap model for explore/summary/compaction; strong for architecture/review | Lower cost per task | Medium | Quality loss | Quality + cost per accepted task |
| P8 | Adaptive delegation | Subagents only for verbose independent work or real parallelism | Smaller main context, not necessarily lower total cost | Medium | Total cost can rise | Main vs total tokens |
| P9 | Conditional repo indexing | Graphify/grep only for large repos; hash freshness | Fewer broad reads | High | Stale index | Reads/tokens on large repos |
| P10 | Output and thinking budgets | Lower effort/thinking on simple tasks | Fewer output tokens | Low | Quality loss | Quality + output tokens |
| P11 | MCP/tool overhead audit | Defer/disable unused MCP servers; prefer CLI tools | Smaller system/tool prefix | Low | Missing tools | Prefix size + cache stability |
| P12 | Specific prompts / plan first | Narrow requests, plan before broad edits | Fewer wrong turns | Low | User discipline | First-pass acceptance |

## 3. Detailed proposals

### P1 — Remove inlined skill bodies (do this first)

**What:** in `~/.config/opencode/opencode.json`, remove the 11 `SKILL.md` paths
from `instructions`. Keep a trimmed `INSTRUCTIONS.md` (or a router) and rely on
`skills.paths` for discovery. The 11 files are already in
`~/.config/opencode/skills`.

**Why:** `instructions` load every turn; skills load on demand. The official
Claude Code guidance says the same: move workflow instructions from `CLAUDE.md`
to skills and keep the base file small.

**Expected:** a static reduction of about 128,000 characters, or **~33,760
estimated tokens per turn** per the audit, before cache effects. Cached input is
cheaper, but the text still occupies the window and competes for attention. Do not
translate this into a dollar figure without measurement.

**Measured in an isolated config root (2026-11-25):** copying the config to
`XDG_CONFIG_HOME=/tmp/ak-config` and removing the 11 paths resolved to **1
instruction instead of 12**; `audit-context` reported **2,188 tokens, 0 redundant
bodies, and 329 skills still discovered**. The real global config was not touched.

**Runtime probe (2026-11-25):** both arms called `skill {id: verification-loop}`
and answered `verification-loop`. The patched arm used **41,583 uncached input vs
74,158 control** (−32,575, 96.5% of the static estimate). One prompt, one run per
arm; evidence in `project/probe-host-cleanup-2026-11-25.md`.

**Applied (2026-11-25):** the global config was patched after the probe. Backup:
`~/.config/opencode/opencode.json.bak-20261125T171642`. Rollback: `cp -p` that file
over `opencode.json` and restart. The global probe kept the same skill call
(43,203 input). Restart OpenCode before the cache-aware A/B.

**The remaining cost is larger than the router:** the host discovers **329
skills** with **~29,462 estimated tokens of metadata**. After P1, host always-on
is still **~31,650 tokens**. Portfolio size is the next lever; adding more skills
makes this worse.

**Remediation (requires approval, outside this repository):**

1. Dry-run in an isolated config root (as above); confirm 1 instruction and 329
   skills discovered.
2. Back up `~/.config/opencode/opencode.json`.
3. Remove the 11 `SKILL.md` paths from `instructions`; keep the trimmed
   `INSTRUCTIONS.md`.
4. Keep `skills.paths` pointing to `~/.config/opencode/skills`.
5. Restart OpenCode and confirm the skills are still listed.
6. Re-run `npm run audit:context` and the cache-aware A/B.
7. Decide a skill-portfolio target; 329 is the next dominant cost.

**How to measure:** record the always-on char/token count before and after; run
the cache-aware A/B on five fixtures; confirm the skills are still discoverable
and triggered when needed.

**Risk:** if the agent relied on those bodies being always present, behavior may
change. Test on the eval fixtures and on a real project. Keep a backup of the
config.

### P2 — Context audit and budget

**What:** add `agent-kit audit-context` (or `doctor --context`) that scans the
project and, when given a config path, the host config. Report:

- total always-on characters and estimated tokens;
- files listed as `instructions` that are also available as skills;
- duplicate instruction content across `AGENTS.md`, `CLAUDE.md`, and skills;
- files over a threshold;
- tool/MCP definitions if the runtime exposes them.

**Why:** a package that promises context discipline must detect context waste in
the host. This is also the feature that would have caught the 136k prefix
immediately.

**Expected:** no direct saving, but it makes P1 and future regressions visible.
A CI check can fail when the router or instruction block exceeds its budget.

**Risk:** false positives when a file is intentionally always-on. Report, do not
auto-delete.

### P3 — Compaction policy

**What:** for OpenCode, start from:

```jsonc
{
  "compaction": {
    "auto": true,
    "keep": { "tokens": 10000 },
    "buffer": "20%",
    "background": true
  },
  "agents": {
    "compaction": { "model": "<a cheaper model>" }
  }
}
```

Keep `STATE.md` as durable state before compacting. Compact at natural pauses,
not mid-task. OpenCode's default keeps 15,000 recent tokens; lowering it preserves
less detail, so this is a hypothesis, not a recommendation.

**Why:** compaction replaces older history with a summary; the summary request
itself costs tokens, and background compaction can waste a summary if the session
ends before it is used.

**Expected:** less context in long sessions; the effect on total cost depends on
how often compaction runs and how much detail is needed.

**How to measure:** long-session fixture, fixed turn count, task success,
context-recovery accuracy, total tokens and cache. Compare 15k vs 10k vs manual
compaction only.

**Risk:** lossy summaries, lost edge cases, extra summary cost.

### P4 — Enforce log compression

**What:** `shrink-output` exists but is manual. Make it the default path for
test/build/lint:

- an OpenCode plugin/hook that rewrites matching commands, or
- project aliases (`npm run test:quiet`), plus a router rule, or
- a wrapper command documented in `AGENTS.md`.

Claude Code documents a PreToolUse hook that rewrites test commands; OpenCode has
a plugin API with `tool.execute.before`. The exact mechanism must be verified
against the current runtime.

**Why:** verbose test output is a major context consumer. Our script already
keeps failures, stack traces, and summaries, and preserves the full log locally.

**Expected:** large per-command reduction, but dependent on the log shape. Do not
promise a percentage.

**How to measure:** raw bytes/tokens vs filtered for the same command; confirm
failures remain diagnosable.

**Risk:** filtering can hide evidence. Keep the full log path and test the filter
on failing commands.

### P5 — Prompt-cache hygiene

**What:** keep the prefix stable:

- choose model and effort at the start; avoid mid-session switches;
- do not change tool/MCP definitions mid-task;
- keep instruction files stable; skills append to the conversation and preserve
  the cached prefix;
- compact at pauses, not in the middle of a task;
- in evaluation, alternate arms and record cached versus uncached input.

**Why:** cache matching is prefix-based. A change anywhere in the prefix
recomputes everything after it. Our matrix-5 sessions show large cache-read
differences with comparable tool/read counts.

**Expected:** fewer expensive cache misses, not necessarily fewer raw tokens.

**How to measure:** cache read/write per run; ratio of cached input; cost per
accepted task.

### P6 — Lite mode

**What:** test a router-only or reduced-skill installation for Direct and
Planned work. Our sessions show **zero skill-tool loads**, so the router may be
doing most of the behavioral work. If behavior holds without the full skill set,
ship a lite mode with a smaller prefix and less ceremony.

**Why:** the best token saving is not loading what the task does not use. The
current evidence suggests the skills are not being invoked anyway.

**How to measure:** A/B on Direct/Planned fixtures: router-only vs full kit;
checks, first-pass acceptance, tokens, tool calls.

**Risk:** the skills may be needed on less familiar tasks; test a broad set, not
only the happy path.

### P7 — Model routing

**What:** where the runtime supports per-agent models, use a cheaper model for
`explore`, `compaction`, `summary`, and `title`; keep a strong model for
architecture, debugging, and review.

**Why:** the same work can be done by a cheaper model when it is retrieval or
summarization, not judgment.

**How to measure:** quality and cost per accepted task; do not switch mid-session
without accounting for cache invalidation.

**Risk:** quality loss in exploration can cause wrong edits later.

### P8 — Adaptive delegation

**What:** use subagents only for independent verbose work (test logs, web fetches,
large reads) or real parallelism. Give them a cheaper model and a bounded output.

**Why:** a subagent preserves the main context but has its own requests; total
usage can rise. Claude Code's own docs note that subagents still draw usage and
agent teams can use ~7× the tokens.

**How to measure:** main-context tokens and total tokens separately; cost per
accepted task.

### P9 — Conditional repo indexing

**What:** do not make Graphify or an index a core dependency. Use it when the repo
is large and broad exploration is the bottleneck; check content hashes before
trusting it; fall back to grep.

**Why:** our fixtures needed 1–6 reads. An index adds setup and staleness risk
without helping small work.

**How to measure:** reads and tokens on a large repository with and without the
index.

### P10 — Output and thinking budgets

**What:** lower effort/thinking for simple tasks; reserve high effort for
architecture, debugging, and review.

**Why:** thinking tokens are billed as output and can dominate a simple task.

**How to measure:** output tokens and quality; do not use telegraphic prompts as
a substitute.

### P11 — MCP and tool overhead

**What:** audit MCP servers and tool definitions; disable unused ones; prefer CLI
tools where they are more context-efficient.

**Why:** tool definitions sit in the system/tool prefix and can invalidate the
cache when they change.

**How to measure:** prefix size, cache stability, and task success.

## 4. Hypotheses to test

| ID | Hypothesis | Design | Decision rule |
|---|---|---|---|
| H1 | Removing 11 inlined skill bodies reduces prefix by ~33.7k estimated tokens with no behavior loss | Static audit + cache-aware A/B on 5 fixtures | Ship if checks hold and prefix drops |
| H2 | `keep.tokens=10000` + manual compact at pauses reduces long-session cost without quality loss | Long-session fixture, fixed turns, compare 15k/10k/manual | Ship only if recovery accuracy holds |
| H3 | Enforced log filtering reduces tool-output tokens without hiding failures | Same failing command raw vs filtered | Ship if failures remain diagnosable |
| H4 | Router-only lite mode matches full kit on Direct/Planned | A/B on 5 fixtures, 3 runs | Ship lite if checks match and cost is lower |
| H5 | Cache-aware protocol removes most of the uncached-input gap | Alternate arms, record cache | If gap persists, investigate content |
| H6 | Cheaper compaction/summary model reduces cost without quality loss | A/B summary model | Ship if task success holds |
| H7 | Subagents reduce main-context tokens but may raise total cost | Verbose log task, main vs total | Use only when total cost or latency wins |
| H8 | Repo indexing helps only above a size threshold | Small vs large repo | Keep optional |

## 5. Anti-patterns

- Telegraphic "caveman" prompts as a savings strategy: not proven, and they can
  increase retries.
- Inlining skill bodies as `instructions`.
- Loading hundreds of skills.
- Subagents by default.
- Treating compaction as free.
- Claiming savings from raw input without cache accounting.
- Adding a graph/index to a small repository.
- Optimizing output tokens while ignoring input context.

## 6. Suggested sequence

### First 30 days

1. P0 cache-aware protocol.
2. P1 remove inlined skill bodies.
3. P2 context audit and budget.
4. Measure H1 and H5.

### 30–60 days

5. P3 compaction policy (H2).
6. P4 enforced log filtering (H3).
7. P5 cache hygiene.
8. P6 lite mode (H4).

### 60–90 days

9. P7 model routing (H6).
10. P8 delegation (H7).
11. P9 indexing (H8) only if the data supports it.
12. P10/P11 as low-risk adjustments.

## 7. Sources

- Claude Code, "Manage costs effectively": https://code.claude.com/docs/en/costs
- Claude Code, "How Claude Code uses prompt caching":
  https://code.claude.com/docs/en/prompt-caching
- OpenCode, "Compaction": https://opencode.ai/docs/compaction/
- OpenCode, "Config": https://opencode.ai/docs/config/
- Project evidence: `project/cost-analysis.md`, `project/eval-matrix-5.md`,
  `project/token-history.md`, `project/token-economics-analysis.md`

## 8. What will not be claimed

- No fixed percentage from any proposal until a cache-aware run exists.
- No dollar saving from static token reduction without pricing and cache data.
- No behavior improvement without checks and first-pass acceptance.
