# Runbook — two-session pilot

This runbook assumes two participants: one beginner and one experienced. It takes
about 75 minutes each. The facilitator must run the hidden checks; the participant
must not see them.

## 1. Prepare the workspaces

```bash
node evals/human-study/prepare-session.mjs \
  --participant P01 --experience beginner --condition minimal --task T1

node evals/human-study/prepare-session.mjs \
  --participant P01 --experience beginner --condition guided --task T2

node evals/human-study/prepare-session.mjs \
  --participant P02 --experience experienced --condition minimal --task T2

node evals/human-study/prepare-session.mjs \
  --participant P02 --experience experienced --condition concise --task T1
```

Each command prints the workspace path and writes `SESSION.md` and `session.json`.

## 2. Run a session

1. Open a terminal in the workspace.
2. Start OpenCode and paste the prompt from `SESSION.md`.
3. Start the timer at the first prompt. Ask the participant to think aloud.
4. Clarify only the task text. After 3 minutes stuck, record an intervention and
   give the smallest hint that unblocks.
5. Stop at the first green verification or at 25 minutes. In kit arms this is
   `node .aitoolkit/scripts/verify.mjs`; in the minimal arm it is the repo test
   command (`node --test test/`).
6. Run the hidden command from `SESSION.md` yourself.
7. Fill the score sheet; add a JSONL record (see schema).

## 3. Suggested JSONL record

```json
{"participant":"P01","experience":"beginner","arm":"minimal","task":"T1","order":"T1-T2","accepted":false,"timeSeconds":900,"totalSeconds":1200,"verifyLevel":0,"explanation":1,"quiz":1,"confidencePre":3,"confidencePost":2,"interventions":2,"toolCalls":12,"inputTokens":45000,"notes":"needed help with the threshold"}
```

## 4. Analyze

```bash
node evals/human-study/analyze.mjs records.jsonl
```

With two participants this is descriptive only. Do not report an effect.

## 5. Stop rules

- Stop the session if the participant is uncomfortable.
- Do not reveal the arm or the hypothesis until both sessions are complete.
- Do not reuse a workspace between sessions.
- Do not use real secrets or production repositories.
