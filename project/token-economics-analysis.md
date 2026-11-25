# Token economics — what agent-kit can and cannot save

Date: 2026-11-25
Status: model and measurement plan. **No numeric saving is claimed until measured.**

## Two different questions

1. **Does installing into `.agents/skills/` instead of per-runtime folders save
   tokens?** No. The directory name does not change what the model reads. That
   decision saves maintenance drift and disk, nothing else.
2. **Does agent-kit reduce token spend?** It targets real reductions, but not as
   a fixed percentage, and not on every task. The mechanisms, the costs, and the
   measurement plan are below.

## Where the money actually goes

In a long agent session, cost is dominated by, in order:

1. **Conversation history resent every turn.** Grows with every message and tool
   result; a long session pays for earlier turns repeatedly.
2. **Tool output pasted into context.** Test/build/lint logs and full diffs are
   large, mostly redundant, and stay in history.
3. **Always-on instruction prefix.** Loaded every turn, before any work starts.
4. **Retries and rework.** A wrong turn produces more history that is then resent.
5. **Skill metadata listing.** Name + description for every discovered skill,
   every turn.

agent-kit can attack 2, 3, 4 and 5 directly. It can attack 1 only through the
checkpoint/reset workflow, which depends on the developer actually starting a
clean session.

## Measured baseline in this environment

The active OpenCode config
(`~/.config/opencode/opencode.json`) lists **12 files as always-on
`instructions`**, including full `SKILL.md` bodies:

| File | Characters |
|---|---:|
| `instructions/INSTRUCTIONS.md` | 8,314 |
| `tdd-workflow/SKILL.md` | 23,036 |
| `security-review/SKILL.md` | 12,922 |
| `coding-standards/SKILL.md` | 12,758 |
| `frontend-patterns/SKILL.md` | 15,432 |
| `frontend-slides/SKILL.md` | 7,099 |
| `backend-patterns/SKILL.md` | 13,349 |
| `e2e-testing/SKILL.md` | 8,042 |
| `verification-loop/SKILL.md` | 3,968 |
| `api-design/SKILL.md` | 13,196 |
| `strategic-compact/SKILL.md` | 9,725 |
| `eval-harness/SKILL.md` | 8,736 |
| **Total** | **136,577** |

At the rough `chars / 3.8` heuristic used in the v1 spec, that is about
**35,900 tokens of fixed prefix per turn**, before the user's message, before any
file is read, and before any tool runs. The exact tokenizer count will differ;
the order of magnitude is the point.

This is the failure mode agent-kit is designed to remove: skill **bodies** are
being used as always-on instructions instead of being discovered by metadata and
loaded on demand.

## What agent-kit changes

| Mechanism | Direction | Why it works | How it is measured |
|---|---|---|---|
| Router-only always-on (≤900 tokens) instead of inlined skill bodies | **Large reduction** | The fixed prefix drops from tens of thousands of tokens to under one thousand | Count characters of the installed instruction block; tokenizer count per runtime |
| 7 skills instead of 300+ | **Moderate reduction** | Fewer name+description entries in every turn's skill list; avoids Codex's 2% cap truncation | Count listing bytes per runtime |
| References loaded on demand | **Moderate reduction** | Long checklists and examples never enter context unless the task needs them | Measure bytes loaded per task |
| `shrink-output.mjs` around test/build/lint | **Large per command** | Keeps failure headers, stack traces, and summary; drops progress noise before it enters history | Compare raw vs filtered bytes on the same command |
| `review-packet.mjs` with a line cap | **Moderate per review** | Sends a bounded packet instead of a full diff plus untracked files | Compare packet bytes vs raw diff |
| Focused tests first, full suite at close | **Moderate** | Avoids dumping a full suite log on every iteration | Count test-output bytes per task |
| `STATE.md` + clean-session resume | **Largest for long sessions** | Stops resending accumulated history; resume costs a small state file | Compare tokens at turn N with and without reset |
| Adaptive delegation | **Neutral to negative** | A subagent can preserve the main context but adds calls and duplicated reads | Measure total calls and tokens, not just main-context size |
| Less rework | **Largest business impact** | Fewer correction cycles means less history, fewer reruns, lower cost per accepted task | First-pass acceptance and cost per accepted task |

## Where agent-kit costs more

Honesty requires listing the overhead:

- 7 skill descriptions and a router are still always-on.
- Verification, review, and debugging add steps and output.
- Memory updates write tokens.
- Subagents can duplicate work; spec `04` §2.5 is right that delegation is not
  automatically cheaper.
- Trivial tasks may be **net neutral or slightly negative**: the router and the
  discipline cost a little, and there is no long log or long history to compress.

The correct expectation is therefore **not** "always cheaper". It is:

- trivial task: roughly break-even;
- medium task with verbose logs: clear reduction;
- long multi-hour session: order-of-magnitude reduction if the session is reset
  through `STATE.md`;
- rework-prone task: the biggest saving, because it is measured in avoided
  cycles, not in one reply.

## Prompt caching does not erase the problem

Static prefixes may be cached by the provider, and cached input can be much
cheaper than fresh input. That reduces the marginal price but does not:

- free the context window — 36k tokens of prefix still crowd out the actual task;
- remove cache-miss cost after edits or model switches;
- fix attention dilution (`context rot`), which drives wrong turns and retries.

So caching changes the price per token, not the need for a small prefix.

## The metric that matters

```
Efficiency = accepted, verified deliveries / total execution cost
```

Cost includes input tokens, output tokens, extra model calls, tool execution, and
rework. A run that is 30% cheaper but needs three correction rounds is not a
saving.

## How the claim will be proven

1. **A/B on identical fixtures:** agent without agent-kit vs. agent with it.
2. **8 fixtures** from `project/v1-v2-comparison.md` C9 (ambiguity, one-file
   high-impact, feature with business rules, misleading bug symptom, context
   resume, security-sensitive, UI without identity, cost-sensitive delegation).
3. **Record per run:** kit version, runtime and version, model, reasoning
   setting, initial commit, prompt, final result, test evidence, input/output
   tokens, model calls, tool calls, wall time, retries, and first-pass
   acceptance.
4. **Report distributions, not one run.** Stochastic models need repetition;
   at minimum 3 runs per fixture, reporting median and spread.
5. **Publish a number only when it comes from a recorded run**, with the
   environment attached. Until then the README uses qualitative language.

## What will never be claimed

- "15–25% savings from writing in English" — unmeasured and tokenizer-dependent.
- "90% log reduction" as a guarantee — depends on log shape; report per command.
- "Zero dependencies means no security risk" — false.
- Any fixed percentage as a product promise before the eval harness produces it.
