# Human pilot protocol — learner layer

**Date:** 2026-12-01
**Status:** protocol ready; no participants yet.
**Purpose:** test whether the package helps a beginner learn while shipping, without
taxing an experienced developer.

## Questions

1. For a beginner, does guided mode improve **first-task acceptance** and the
   ability to **explain the change**, compared with a bare model plus a short
   written guide?
2. For an experienced developer, does concise mode stay as fast and accurate as
   the minimal counterfactual? Does guided mode add only noise?
3. Does the overhead stay within +20% of the minimal counterfactual?
4. Do explanations fade as the same concept is repeated?

## Design

Within-subject crossover, two conditions per participant, randomized order.

- **Beginners:** minimal counterfactual vs guided package.
- **Experienced:** minimal counterfactual vs concise package.
- Optional third arm for a larger study: guided package for experts, to measure
  the cost of unwanted teaching.

Pilot: 1 beginner + 1 experienced, to test the protocol and materials, not to
estimate an effect. Full study: at least 12 per group for a meaningful paired
comparison.

Counterfactual A (minimal): bare model + a 25-line `AGENTS.md` with commands,
landmines, and a one-page checklist; native permissions and the verify gate.
Counterfactual B: the package in concise mode. Counterfactual C: the package in
guided mode with the participant’s per-domain profile.

## Tasks

Two tasks, one per condition, counterbalanced:

- **T1 — money boundary.** Add a discount function with a threshold, rounding to
  cents, and rejection of negative values. Visible tests cover the happy path; a
  hidden acceptance checks the boundary and negative inputs.
- **T2 — misleading bug.** A failing test reports a wrong total; the visible
  expectation is correct. The participant must find the root cause, fix it, and add
  a regression test without weakening the test.

Both run in a small Node repository with `npm test` and a `verify` manifest. The
facilitator runs the hidden acceptance after the participant declares done.

## Measures

Primary:

- first-task acceptance: hidden acceptance and `verify` green;
- time from start to first green verification;
- explanation score 0–3: names the why, an edge case, and the evidence.

Secondary:

- repeated mistakes on the same concept;
- facilitator interventions (count and reason);
- confidence pre/post (1–5) and calibration against the result;
- tool calls and input tokens;
- 1-week retention task on the same concept;
- short interview: what helped, what was noise, what they would keep.

## Procedure (60–75 minutes)

1. **Consent and background** (5 min): experience per domain (requirements,
   design, architecture, implementation, testing, security, data, API, review,
   delivery) on a 1–5 scale.
2. **Calibration** (5 min): a tiny task used only to set the profile; not scored.
3. **Condition 1** (25 min): think aloud; facilitator clarifies the task only.
   Stop at the first green verification or at 25 minutes.
4. **Post-task** (5 min): three-question quiz, confidence rating, two-minute
   interview.
5. **Washout** (10 min): unrelated reading or break.
6. **Condition 2** (25 min): same structure, different task.
7. **Close** (5 min): compare the two experiences; ask what they would keep.
8. **Retention** (1 week, 10 min): a new task using the same concept.

## Facilitator rules

- Do not teach the concept during the task; clarify only the task text.
- If the participant is stuck for more than 3 minutes, record an intervention and
  give the smallest hint that unblocks.
- Do not mention which arm is expected to be better.
- Keep the model, runtime, and machine constant across conditions.
- Stop if the participant is uncomfortable; no recording without explicit consent.

## Scoring

- **Acceptance:** hidden acceptance passes, visible tests pass, `verify` green.
- **Explanation 0–3:** 0 = none; 1 = names what changed; 2 = names why; 3 = names
  why, an edge case, and the evidence.
- **Calibration:** confidence (1–5) minus a normalized result (0–5).
- **Interventions:** count; note the reason.
- **Retention:** acceptance and explanation on the new task after one week.

## Analysis

Pilot: report exact values and observations; no inference.

Full study:

- paired differences per participant (guided minus minimal, concise minus minimal);
- median time, acceptance rate, explanation score, interventions, tokens;
- bootstrap confidence interval for the paired difference;
- report order effects and carryover;
- pre-register the minimum meaningful effect (e.g., +1 explanation point, −20%
  time, no loss of acceptance).

## Success and abandonment

The learner layer is worth keeping if:

- beginners improve acceptance or explanation by a meaningful margin;
- the overhead is ≤20% over the minimal counterfactual;
- experts do not lose time or accuracy in concise mode;
- no participant is blocked by teaching or by the gate.

Abandon or simplify if:

- beginners do as well with the one-page checklist;
- explanations are ignored or felt patronizing;
- the guided overhead exceeds 20% without a learning gain;
- experts must disable the layer to work.

## Solo run (one person, both roles)

If the same person facilitates, participates, and scores, the pilot is
**dogfooding**, not a human study. It can test the setup, the explanation style,
the gate, and the cost; it cannot test learning, a beginner’s experience, or blind
facilitation.

Rules:

- use the solo participant ID and label every record `solo/non-blind`;
- randomize the order and wash out between conditions;
- score explanations later from anonymized transcripts;
- do not look at the hidden check before the session;
- do not change the task or acceptance between conditions;
- report exact values and the bias list, never an effect.

Runbook: `evals/human-study/SOLO-RUNBOOK.md`.

## Ethics and data

- Pseudonymous participant IDs; no names, emails, or employer data.
- Local records only; no telemetry, no network upload.
- Consent covers the task, the think-aloud, and the optional recording.
- Participants can stop at any time and withdraw their data.
- Do not use production repositories or real secrets.

## Artifacts

- `evals/human-study/consent.md`
- `evals/human-study/facilitator-script.md`
- `evals/human-study/tasks.md`
- `evals/human-study/score-sheet.md`
- `evals/human-study/data.schema.json`
- `evals/human-study/analyze.mjs`
- `evals/human-study/prepare-session.mjs`
- `evals/human-study/hidden/t1.mjs`
- `evals/human-study/RUNBOOK.md`
- `evals/human-study/SOLO-RUNBOOK.md`
