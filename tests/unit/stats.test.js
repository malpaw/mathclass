import test from 'node:test';
import assert from 'node:assert/strict';
import { activity, daysPlayed, factStats, hardest } from '../../src/core/stats.js';
import { emptyState } from '../../src/core/state.js';
import { NOON, record } from './helpers.js';

const r = (...items) => items.map(([ok, ms]) => ({ ok, ms }));

test('accuracy uses recent answers and typical time is the median', () => {
  const s = factStats(record({ recent: r([true, 2000], [false, 9000], [true, 4000]) }));
  assert.equal(Math.round(s.accuracy * 100), 67);
  assert.equal(s.typicalMs, 4000);
  assert.equal(factStats(undefined), null);
});

test('hardest lists low boxes first and leaves out facts that go well', () => {
  const facts = {
    'mul:2x2': record({ box: 5 }),
    'mul:6x7': record({ box: 1, recent: r([false, 9000], [false, 9000]) }),
    'mul:7x8': record({ box: 1, recent: r([true, 9000], [false, 9000]) }),
    'mul:3x4': record({ box: 2, recent: r([true, 9000]) }),
  };
  assert.deepEqual(hardest(facts, 10).map((h) => h.fact.id), ['mul:6x7', 'mul:7x8', 'mul:3x4']);
  assert.equal(hardest(facts, 1).length, 1);
});

test('activity lists every day in order, including days without play', () => {
  const days = { '2026-12-22': { answered: 10, correct: 8, rounds: 1 }, '2026-12-20': { answered: 5, correct: 5, rounds: 0 } };
  const list = activity(days, NOON, 3);
  assert.deepEqual(list.map((d) => [d.date, d.answered]), [['2026-12-20', 5], ['2026-12-21', 0], ['2026-12-22', 10]]);
});

test('days played counts days with at least one answer', () => {
  assert.equal(daysPlayed(emptyState().days), 0);
  assert.equal(daysPlayed({ a: { answered: 1 }, b: { answered: 3 } }), 2);
});
