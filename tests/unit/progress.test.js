import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyState } from '../../src/core/state.js';
import { finishRound, recordAnswer } from '../../src/core/progress.js';
import { DAY, NOON, record } from './helpers.js';

test('an answer updates the fact, stars and the day', () => {
  const { state, stars } = recordAnswer(emptyState(), { factId: 'add:3+4', correct: true, ms: 2000, now: NOON });
  assert.equal(stars, 1);
  assert.equal(state.stars, 1);
  assert.equal(state.facts['add:3+4'].box, 3);
  assert.deepEqual(state.days['2026-12-22'], { answered: 1, correct: 1, rounds: 0 });
});

test('it reports a newly mastered fact and new stickers', () => {
  const before = { ...emptyState(), stars: 19, facts: { 'add:3+4': record({ box: 4 }) } };
  const { state, mastered, stickers } = recordAnswer(before, { factId: 'add:3+4', correct: true, ms: 2000, now: NOON });
  assert.equal(mastered, true);
  assert.deepEqual(stickers.map((s) => s.id), ['level-2']);
  assert.equal(state.stickers['level-2'], '2026-12-22');
});

test('a day belongs to local time and each day is counted separately', () => {
  let { state } = recordAnswer(emptyState(), { factId: 'add:1+1', correct: true, ms: 1, now: NOON });
  ({ state } = recordAnswer(state, { factId: 'add:1+1', correct: false, ms: 1, now: NOON + DAY }));
  state = finishRound(state, NOON + DAY);
  assert.deepEqual(state.days['2026-12-23'], { answered: 1, correct: 0, rounds: 1 });
  assert.equal(Object.keys(state.days).length, 2);
});
