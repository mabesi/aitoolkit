# Evaluation

> **Status:** structure only. Written in M2.

## Purpose

Prove that agent-kit improves outcomes, and prevent unmeasured marketing.

## Planned sections

1. **Comparison arms** — without agent-kit, with agent-kit, and a reference pack
   where a comparison is meaningful.
2. **Fixtures (8)**
   - ambiguous request with implicit requirements;
   - one-file change with high blast radius;
   - feature with business rules;
   - bug whose symptom hides the root cause;
   - context resume after a clean session;
   - security-sensitive request;
   - UI with no predefined identity;
   - task where delegation may or may not pay off.
3. **Metrics** — task success, first-pass acceptance, regression rate, cost per
   accepted task, context-recovery accuracy, false-positive review rate.
4. **Visual quality** — screenshots at standard sizes, accessibility checks,
   behavior checks, contract comparison, blind human rating.
5. **Run record** — kit version, runtime and version, model, reasoning setting,
   initial commit, prompt, result, test evidence, tokens, calls, wall time,
   retries.
6. **Repetition** — at least three runs per fixture; report median and spread.
7. **Anti-gaming** — identical fixtures across arms, no prompt tuning against the
   fixture, failures included.
8. **Claims policy** — results are reported even when they are neutral or
   negative.

## Acceptance criteria

- All eight fixtures run end to end and produce a record.
- A regression in a later version is visible against the baseline.
- No README claim lacks a linked run.

## Open questions

- Where run records are stored and how they are versioned.
- Whether model-based grading is allowed, and with what calibration.
