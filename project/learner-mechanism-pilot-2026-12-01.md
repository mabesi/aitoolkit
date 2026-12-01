# Learner mechanism pilot

**Date:** 2026-12-01
**Question:** does the learner profile actually change the explanation, without a
human in the loop?
**Model:** `opencode-go/deepseek-v4.1-flash`, OpenCode 2.4.0.

This is a mechanism check, not a human study. It cannot support a learning claim.

## Setup

Two identical small repositories with the kit installed and the policy plugin.
Same task shape: add a one-line function and a test.

| Arm | Profile | Task |
|---|---|---|
| Guided | implementation intermediate, testing beginner, explain auto | `double(n)` |
| Concise | implementation advanced, testing advanced, explain concise | `triple(n)` |

## Result

| Arm | Response | Input | Cache read | Output | Tools |
|---|---|---:|---:|---:|---:|
| Guided | two short paragraphs: what changed, why a test, one pitfall | 46,509 | 281,728 | 1,023 | 10 |
| Concise | four terse bullets: change, evidence, one note | 45,879 | 234,496 | 854 | 10 |

Both chose Direct and skipped `ak-plan`/`ak-review`. Both ran `verify`; both
produced a green focused test.

The guided response explained the **why** and a **pitfall**; the concise response
did not. The cost difference was small but in the expected direction: less cache
read and fewer output tokens in concise mode.

## Finding

The verification level was **config-driven**, not model-chosen: the agent ran
`verify` without `--level`, so `hookLevel` (2 in the generated config) applied. The
"adaptive" levels are explicit operator settings; the model did not select level 1
for a one-line change. This is acceptable for now, but the kernel instruction is not
strong enough to make the choice automatic.

## Limits

- One run per arm, different task names, same model.
- No human beginner or expert; no quiz, no retention, no explanation rubric score.
- No acceptance failure; both tasks were trivial.

## Next

Run the human protocol with one beginner and one experienced participant. If the
level choice matters, consider deriving a default level from the diff size or
making the kernel name the level explicitly before verification.
