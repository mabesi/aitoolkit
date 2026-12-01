import test from 'node:test';
import assert from 'node:assert/strict';

import { summarize } from '../evals/human-study/analyze.mjs';

test('summarize groups by experience and arm', () => {
  const rows = [
    { experience: 'beginner', arm: 'guided', accepted: true, timeSeconds: 10, quiz: 2, explanation: 2, interventions: 1 },
    { experience: 'beginner', arm: 'guided', accepted: false, timeSeconds: 20, quiz: 1, explanation: 1, interventions: 3 },
    { experience: 'experienced', arm: 'concise', accepted: true, timeSeconds: 8, quiz: 3, explanation: 2, interventions: 0 },
  ];
  const summary = summarize(rows);
  assert.equal(summary.length, 2);
  const beginner = summary.find((row) => row.key === 'beginner/guided');
  assert.equal(beginner.n, 2);
  assert.equal(beginner.accepted, 1);
  assert.equal(beginner.medianTime, 15);
  assert.equal(beginner.meanQuiz, 1.5);
  assert.equal(beginner.meanInterventions, 2);
});
