# Host cleanup probe — 2026-11-25

**Status:** local evidence. One prompt, two arms, one run each. **Not a savings
claim.** The purpose was to test whether removing the 11 duplicated `SKILL.md`
paths from `instructions` preserves skill discovery and invocation, and whether
the measured input drop matches the static audit.

## Question

The static audit estimated that the 11 inlined skill bodies cost ~33,760 tokens
per turn. Does removing them:

1. leave the config valid;
2. keep the 329 skills discoverable;
3. still allow the model to invoke a skill; and
4. reduce measured input by the estimated amount?

## Method

- OpenCode **2.4.0**, model `opencode-go/deepseek-v4.1-flash`.
- **Arm A (patched):** `XDG_CONFIG_HOME=/tmp/ak-config`, a copy of the global
  config with the 11 `SKILL.md` paths removed from `instructions`. Resolved
  `instructions`: 12 → 1.
- **Arm B (control):** `XDG_CONFIG_HOME=/tmp/ak-config-original`, an exact copy of
  the global config. Resolved `instructions`: 12.
- Both arms kept `skills.paths` pointing to the same host skills directory.
- Same workspace `/tmp/ak-probe`, same prompt, same flags:
  `--standalone run --model ... --archived --auto --format json`.
- All `OPENCODE_*` environment variables were stripped; `PWD` was set to the
  workspace.
- Events were parsed for `tool_use`, `step_finish` tokens, and text.

Prompt (SHA-256 `240b33e71003bce5265df7358eac5b2fb1b1fd46dda8c272e157125b56b9c742`):

> Use the skill tool to load the verification-loop skill. Then reply with the
> exact name field from that skill. Do not read files and do not use any other
> tool.

## Results

| Metric | Patched | Control | Delta |
|---|---:|---:|---:|
| Resolved `instructions` | 1 | 12 | −11 files |
| Status | 0 | 0 | same |
| Tool call | `skill {id: verification-loop}` | same | same |
| Response | `verification-loop` | same | same |
| Uncached input | 41,583 | 74,158 | **−32,575 (−43.9%)** |
| Cache read | 45,824 | 78,208 | **−32,384 (−41.4%)** |
| Total input | 87,407 | 152,366 | **−64,959 (−42.6%)** |
| Output | 45 | 45 | 0 |
| Reasoning | 0 | 129 | −129 |
| Cache write | 0 | 0 | 0 |

The uncached-input delta is **96.5%** of the static estimate (32,575 / 33,760).
The removed block is sent in each model step; the probe had two steps, which is
why the total input delta is roughly twice the per-step figure.

Sessions:

- patched: `ses_debb6427fffe0pHlfqAlPWe3Uh`
- control: `ses_debb5e473ffe4VOVsqQd8tNHth`

## What it proves

- The patched config resolves without error.
- Skill discovery does not depend on the 11 inlined bodies.
- The model still invokes `verification-loop` through the `skill` tool and returns
  the same answer.
- The static per-turn estimate is reproduced at runtime within ~3.5%.

## What it does not prove

- One prompt, one run per arm; no distribution, no confidence interval.
- A skill-invocation probe, not an engineering task; it says nothing about
  acceptance, rework, or wall time.
- Sequential order and cache state were not controlled across arms.
- No USD figure; provider pricing for this model was not recorded.
- **The remaining prefix is still large:** with the patch, input was 41,583
  tokens, including ~29,462 tokens of always-on metadata for 329 skills. Removing
  the bodies is necessary, not sufficient.

## Reproduction

```bash
rm -rf /tmp/ak-config
node -e '
const fs=require("fs"), os=require("os"), path=require("path");
const c=JSON.parse(fs.readFileSync(path.join(os.homedir(),".config/opencode/opencode.json"),"utf8"));
c.instructions=c.instructions.filter((p)=>!p.endsWith("/SKILL.md"));
fs.mkdirSync("/tmp/ak-config/opencode",{recursive:true});
fs.writeFileSync("/tmp/ak-config/opencode/opencode.json",JSON.stringify(c,null,2));
'
XDG_CONFIG_HOME=/tmp/ak-config opencode --standalone debug config
npm run audit:context -- --config /tmp/ak-config/opencode/opencode.json
```

Then run the probe script with `XDG_CONFIG_HOME` pointing at the patched or the
control root. The raw event logs are local (`/tmp/ak-probe-*.jsonl`) and are not
versioned; the summary is in `project/measurements/host-cleanup-probe.json`.
