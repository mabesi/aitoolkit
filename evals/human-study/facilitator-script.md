# Facilitator script

## Before the session

- Same model, runtime, machine, and network state for both conditions.
- Prepare both workspaces in advance; do not let the participant see the second.
- Randomize the order with a coin flip; record it.
- Open the score sheet and the timer.
- Do not mention which arm is expected to be better.

## Opening

> Thanks for helping. This is a usability pilot, not a test of you. I will ask you
> to think aloud while you work. I can clarify the task, but I will not teach the
> concept. You can stop at any time.

## Calibration (5 minutes)

Ask the participant to rate experience per area (requirements, design,
architecture, implementation, testing, security, data, API, review, delivery) on a
1–5 scale. Set the profile from the answers, then run one tiny task to confirm the
tooling works; do not score it.

## Each condition (25 minutes)

1. Read the task text exactly as written.
2. Start the timer when the participant sends the first prompt.
3. Think-aloud prompt: “Say what you are looking at and why.”
4. Clarify only the task text. If stuck for more than 3 minutes, record an
   intervention and give the smallest hint that unblocks.
5. Stop at the first green verification or at 25 minutes. In kit arms that is
   `node .agent-kit/scripts/verify.mjs`; in the minimal arm it is the repo test
   command.
6. Run the hidden acceptance privately; record pass/fail.
7. Ask the quiz, confidence rating, and two interview questions.

## Interview prompts

- What did you learn, if anything?
- What helped, and what was noise?
- Would you keep this mode for your next task? Why?

## Close

- Ask which condition felt better and why.
- Thank the participant; confirm data withdrawal options.
- Do not reveal the hypothesis until after both conditions.

## Do not

- Do not teach the concept, name the bug, or point at the fix.
- Do not compare the participant with anyone.
- Do not discuss tokens, cost, or expected results during the task.
