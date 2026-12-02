# Solo runbook — one person, both roles

**Status:** dogfooding, not a human study.
**Use when:** the same person prepares the session, uses the tool, and scores the
result.

## What this can show

- whether the setup works end to end;
- whether guided vs concise changes the explanation;
- whether the verify gate and the policy plugin behave;
- time, tool calls, and token cost for the two modes;
- usability problems in the prompts or the workspace.

## What this cannot show

- a learning effect;
- a real beginner’s experience;
- independent facilitation or blind scoring;
- a comparison between people.

The person knows the hypothesis and has seen the code. Treat every result as
anecdotal and label it `solo/non-blind`.

## Preparation

Use the same `prepare-session.mjs`, with a solo participant ID:

```bash
node evals/human-study/prepare-session.mjs \
  --participant S01 --experience beginner --condition guided --task T1

node evals/human-study/prepare-session.mjs \
  --participant S01 --experience experienced --condition concise --task T2
```

`--experience beginner` only sets the profile; it does not make the person a
beginner. If you want to test task-novelty, pick a task in a stack you do not use.

## Run

1. Start a timer before the first prompt.
2. Open OpenCode in the workspace and paste the prompt from `SESSION.md`.
3. Do not give yourself hints beyond the task text. If you get stuck for more than
   3 minutes, record a self-intervention and the reason.
4. Stop at the first green verification or at 25 minutes.
5. Run the hidden command from `SESSION.md`.
6. Answer the three-question quiz, rate confidence, and write two notes: what
   helped, what was noise.

## Bias controls

- Randomize the order; do the second condition on another day if possible.
- Wash out for at least 10 minutes between conditions.
- Score the explanations later from anonymized transcripts, without the arm label.
- Do not look at the hidden check before the session.
- Do not edit the task or the acceptance between conditions.
- Record the order and any familiarity with the task.

## Record

Use the same JSONL schema, with:

```json
{"participant":"S01","experience":"beginner","arm":"guided","task":"T1","order":"T1-T2","accepted":true,"timeSeconds":900,"totalSeconds":1100,"verifyLevel":1,"explanation":2,"quiz":2,"confidencePre":3,"confidencePost":3,"interventions":0,"toolCalls":10,"inputTokens":45000,"notes":"solo/non-blind"}
```

## Analyze

```bash
node evals/human-study/analyze.mjs records.jsonl
```

With one person this is a usability readout, not an effect. Report exact values and
the bias list; do not call it a study.
