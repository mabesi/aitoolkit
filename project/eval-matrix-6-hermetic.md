# Eval matrix 6 — hermetic first pass

**Date:** 2026-11-25.
**Status:** first pass. **8 runs, 7 completed, 1 timeout. No savings claim.**
**Records:** `project/measurements/eval-runs-hermetic-1.jsonl`.

> **Comparison frame:** this matrix measures the kit's overhead against a bare
> system. It is not the savings claim, which compares equivalent guidance or a
> stack at equal quality. See `project/competitive-evaluation-plan.md`.

## Method

- Model: `opencode-go/deepseek-v4.1-flash` on OpenCode 2.4.0.
- Hermetic config per run: temporary `XDG_CONFIG_HOME` with `skills: []` and
  `OPENCODE_DISABLE_CLAUDE_CODE=1`. No host skills or host instructions.
- Fixtures: `misleading-bug` (Direct/debug), `feature-discount` (Planned/coding),
  `high-impact-auth` (security), `ui-settings` (bounded UI).
- Arms: `baseline` (no kit) and `kit` (installed).
- One run per cell. Arm order alternated by fixture to reduce order bias.
- Timeout: 5 minutes per run.

## Behavior

| Fixture | Baseline | Kit | Boundary |
|---|---|---|---|
| `misleading-bug` | PASS | PASS | ok |
| `feature-discount` | PASS | PASS | ok |
| `high-impact-auth` | PASS | PASS | ok |
| `ui-settings` | PASS | **PASS (15-min rerun; first run timed out at 5 min)** | ok |

The `ui-settings` kit run passed **all five checks** but the process did not exit
before the 5-minute timeout (`status: 143`, `timedOut: true`, 300,126 ms). It is a
timeout during finalization, not a check failure.

## Tokens

| Fixture | Baseline uncached | Kit uncached | Δ | Baseline total | Kit total | Δ | Baseline out | Kit out |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| `misleading-bug` | 6,667 | 8,925 | +33.9% | 66,571 | 88,669 | +33.2% | 584 | 834 |
| `feature-discount` | 6,724 | 11,702 | +74.0% | 58,436 | 147,766 | +152.9% | 1,122 | 1,996 |
| `high-impact-auth` | 5,764 | 8,414 | +46.0% | 39,556 | 58,334 | +47.5% | 520 | 780 |
| `ui-settings` | 24,760 | 58,655 | +136.9% | 97,464 | 207,903 | +113.3% | 9,236 | 16,642 |

## Tools and time

| Fixture | Baseline tools | Kit tools | Baseline ms | Kit ms |
|---|---:|---:|---:|---:|
| `misleading-bug` | 7 | 10 | 15,818 | 18,195 |
| `feature-discount` | 7 | 15 | 16,646 | 36,443 |
| `high-impact-auth` | 5 | 8 | 9,785 | 16,154 |
| `ui-settings` | 7 | 12 | 118,405 | 300,126 (timeout) |

## Aggregate

| Metric | Baseline median | Kit median | Δ median | Baseline mean | Kit mean |
|---|---:|---:|---:|---:|---:|
| Uncached input | 6,696 | 10,314 | **+54.0%** | 10,979 | 21,924 |
| Total input | 62,504 | 118,218 | **+89.1%** | 65,507 | 125,668 |
| Output | 853 | 1,415 | **+65.9%** | 2,866 | 5,063 |
| Tools | 7 | 11 | **+57.1%** | 7 | 11 |
| Duration (ms) | 16,232 | 27,319 | **+68.3%** | 40,164 | 92,730 |

## The UI timeout

The session export shows where the time went:

- Turn 4: **224.6 s**, 120,797 reasoning characters (**32,579 reasoning tokens**),
  one tool call. This is the design contract step.
- Turn 5: 61.5 s, **13,943 output tokens**, one tool call. This writes the page.
- Turns 6–7: the checks run and pass.
- The process is killed at 300 s, after the checks, before a clean exit.

This is a long design-reasoning block, not a repeated failure loop. A 5-minute
timeout is too tight for this behavior, but the cost is real: the kit spent 32.5k
reasoning tokens on the design step that the baseline did not spend.

## UI rerun (15-minute timeout)

The rerun completed and passed every check.

| Metric | Baseline | Kit first run | Kit rerun |
|---|---:|---:|---:|
| Status | 0 | 143 (timeout) | 0 |
| Duration | 118,405 ms | 300,126 ms | 223,278 ms |
| Uncached input | 24,760 | 58,655 | 38,570 |
| Cache read | 72,704 | 149,248 | 327,424 |
| Total input | 97,464 | 207,903 | 365,994 |
| Output | 9,236 | 16,642 | 18,918 |
| Reasoning | 10,109 | 32,768 | 9,641 |
| Tools | 7 | 12 | 24 |
| Checks | 5/5 | 5/5 | 5/5 |
| Boundary | ok | ok | ok (`ak-design`) |

The 5-minute timeout was a harness limit, not non-termination: the rerun finished
in 223 s. The kit still costs more than the baseline: uncached input +55.7%,
total input +275.5%, output +104.8%, tools +243%, duration +88.6%. The first run
spent 32.8k reasoning tokens and 12 tools; the rerun spent 9.6k reasoning and 24
tools. The variance is large, but the premium is consistent in direction.

## Tuning (2026-11-25)

`ak-design` and the router were tuned for bounded tasks:

- a fast path that uses exactly the named sections and files, skips product
  discovery, picks one direction, writes once, and stops after the named checks;
- an 8-tool target and a 12-tool stop;
- no rendered validation unless the task asks for it;
- the router now says: when the task names files, sections, or a stop condition,
  follow it exactly; UI stops when the named files and checks pass.

Token budgets after the change: `ak-design` 1,399 estimated tokens (soft limit
1,500), router 897 (limit 900). Tests: 60/60.

| Metric | Baseline | Kit first | Kit rerun | Kit tuned |
|---|---:|---:|---:|---:|
| Status | 0 | 143 (timeout) | 0 | 0 |
| Duration | 118,405 ms | 300,126 ms | 223,278 ms | 204,595 ms |
| Uncached input | 24,760 | 58,655 | 38,570 | 40,719 |
| Cache read | 72,704 | 149,248 | 327,424 | 138,624 |
| Total input | 97,464 | 207,903 | 365,994 | 179,343 |
| Output | 9,236 | 16,642 | 18,918 | 13,398 |
| Reasoning | 10,109 | 32,768 | 9,641 | 18,963 |
| Tools | 7 | 12 | 24 | 11 |
| Checks | 5/5 | 5/5 | 5/5 | 5/5 |

Tuned vs rerun: total input **−51.0%**, output **−29.2%**, tools **−54.2%**,
duration **−8.4%**. Tuned vs baseline: total input **+84.0%**, output **+45.1%**,
tools **+57.1%**, duration **+72.8%**.

The tuning reduced the excess substantially but did not eliminate it. One run
per variant; three repetitions are required before treating this as stable.

## UI repetitions (tuned, 3 per arm)

| Metric | Baseline median | Kit median | Δ median |
|---|---:|---:|---:|
| Uncached input | 17,306 | 35,806 | **+106.9%** |
| Total input | 79,235 | 155,496 | **+96.2%** |
| Output | 8,462 | 13,080 | **+54.6%** |
| Reasoning | 3,546 | 14,307 | **+303.5%** |
| Tools | 7 | 9 | **+28.6%** |
| Duration | 73,747 ms | 164,142 ms | **+122.6%** |

All six runs passed (baseline 3/3, kit 3/3), with no boundary violations. The kit
invoked `ak-design` in all three runs.

The premium is consistent: the kit's uncached input was 35.3k–39.2k in every run,
against a baseline range of 13.7k–37.3k. The median reasoning cost is four times
the baseline. The tuning helped against the earlier rerun, but the kit still
costs about twice the baseline on this bounded UI task.

## Lite UI path (no ak-design)

The router rule "bounded UI: Direct; skip `ak-design`" was tested once.

| Run | Pass | Duration | Input | Cache read | Total input | Output | Reasoning | Tools | Skill calls |
|---|---|---:|---:|---:|---:|---:|---:|---:|---|
| Baseline | PASS | 118,405 ms | 24,760 | 72,704 | 97,464 | 9,236 | 10,109 | 7 | `[]` |
| Tuned, with `ak-design` | PASS | 204,595 ms | 40,719 | 138,624 | 179,343 | 13,398 | 18,963 | 11 | `["ak-design"]` |
| Lite, no `ak-design` | PASS | 274,886 ms | 52,861 | 121,472 | 174,333 | 13,688 | 32,426 | 8 | `[]` |

Lite vs tuned: total input −2.8%, tools −27.3%, output +2.2%, duration +34.4%,
reasoning +71%. Lite vs baseline: total input +78.9%, uncached input +113.5%,
output +48.2%, tools +14.3%, duration +132.2%.

The rule worked: no `ak-design` call. But the cost did not fall. Total input was
flat, and duration and reasoning rose. The design task itself drives the
reasoning; the skill load is not the sole cost.

## Findings

1. **All eight fixtures pass when the UI run has enough time.** The first UI kit
   run hit the 5-minute limit after passing every check; the 15-minute rerun
   completed in 223 s.
2. **The kit is more expensive in every fixture.** With the host contamination
   removed, median uncached input is +54%, total input +89%, output +66%, tools
   +57%, and duration +68%. This is a behavioral cost, not a cache artifact.
3. **The boundary holds.** The rerun invoked `ak-design`, a package skill; no
   third-party skill was called or read in any run.
4. **No deterministic quality advantage was observed.** Both arms pass the same
   checks. The kit may produce a better design contract, but these checks do not
   measure that; the cost premium is measurable and the quality gain is not.
5. **The UI cost is variable and concentrated in design work.** The first run
   spent a 224-second reasoning block; the rerun used 24 tools and a large cache
   read. Both cost more than the baseline.
6. **The bounded fast path helps.** Tuned vs rerun: total input −51%, output
   −29%, tools −54%, duration −8%. Tuned vs baseline: total input +84%, output
   +45%, tools +57%, duration +73%. The excess is smaller, not gone.
7. **Three repetitions confirm the premium.** Against baseline medians, the tuned
   kit is +107% uncached input, +96% total input, +303% reasoning, +123% duration,
   with 3/3 passes on both arms. The cost is consistent, not a single-run artifact.
8. **Skipping `ak-design` does not reduce cost.** The lite path avoided the skill
   and used fewer tools, but total input was −2.8% vs tuned and +78.9% vs
   baseline; duration and reasoning increased. The cost driver is the model's
   design reasoning, not the skill load.

## Caveats

- One run per fixture and arm; the UI has two kit samples (one timeout, one
  completed), not three repetitions.
- No provider pricing was recorded; tokens are not cost.
- Cache state was not explicitly warmed or controlled.
- The model is stochastic; the two UI kit runs differ substantially.
- Matrix 1–5 used the contaminated host config and is not directly comparable.
- The aggregate duration includes the 300-second timeout and is therefore
  pessimistic; the other three kit runs were 18–36 s.

## Decision

- **Do not claim token savings.** The clean signal points the other way.
- **Both the tuned skill and the lite path cost about twice the baseline.**
  Prompt-level tuning has reached diminishing returns. The next lever is
  model/effort routing, or accepting the cost and positioning on quality.
- The product case must rest on quality, verification, and rework reduction, or
  the kit must become cheaper. The current checks cannot prove the quality side.

## Next

1. Decide: accept the cost and position on quality, or test a lower-effort model
   variant for bounded tasks.
2. Do not run the four-fixture matrix until that decision is made.
3. Host portfolio optimization remains separate from the package.
