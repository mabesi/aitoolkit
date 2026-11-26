# Competitor probes — 2026-11-25

**Status:** Phase 0 runtime check. All five installed arms loaded their expected
skill. **Not a task benchmark.**
**Evidence:** `project/measurements/competitor-probe-2026-11-25.json`.

## Method

- OpenCode 2.4.0, `opencode --standalone run`, model
  `opencode-go/deepseek-v4.1-flash`.
- Fresh workspace per arm; clean `OPENCODE_*` environment.
- One config dir per arm, selected with `OPENCODE_CONFIG_DIR`.
- GSD used `HOME=competitors/gsd/home` for its `~/.gsd/defaults.json`.
- Prompt: use the skill tool to load the arm's skill and reply with its name.
  Do not read files or use another tool.

## Results

| Arm | Status | Skill call | Response | Input | Cache read | Output |
|---|---|---:|---|---|---:|---:|---:|
| UIPRO | 0 | `skills` (list) | `ui-ux-pro-max` | 7,979 | 10,240 | 45 |
| Impeccable | 0 | `skills` (list) | `impeccable` | 8,236 | 10,368 | 44 |
| ECC | 0 | `tdd-workflow` | `tdd-workflow` | **46,314** | 45,824 | 47 |
| GSD | 0 | `gsd-help` | `gsd-help` | 6,497 | 11,264 | 45 |
| SuperPowers | 0 | `brainstorming` | `brainstorming` | 10,936 | 12,160 | 47 |

## Observations

1. **Discovery works for all five arms.** UIPRO and Impeccable answered from a
   skill-listing call (`skills`) rather than a specific load; the returned name
   is correct. ECC, GSD, and SuperPowers loaded specific skill IDs.
2. **Isolation works.** Static `debug config` and runtime probes resolved only
   the arm's config dir. No host skills or host instructions were loaded.
3. **ECC pays a large fixed context cost.** On an identical one-skill prompt,
   ECC used 46.3k input tokens, versus 6.5k–10.9k for the other arms. That is the
   329-skill metadata plus its instructions. It is a context cost, not yet a task
   cost.
4. **SuperPowers loaded from the pinned git spec** and GSD's MCP did not break
   the probe.

## Limits

- One prompt, one run per arm.
- The probe verifies discovery and isolation, not quality, speed, or cost per
  accepted task.
- Tokens are not cost; provider pricing was not recorded.
- ECC here is "skills + instructions + agents + commands", without its hooks and
  plugins, to avoid cross-arm effects. Record that in the pilot.

## Next

Phase 1: design pilot with pure, kit, Impeccable, and UIPRO on three tasks, three
repetitions, blind rubric. Phase 2: engineering pilot with pure, kit, ECC, GSD,
and SuperPowers.
