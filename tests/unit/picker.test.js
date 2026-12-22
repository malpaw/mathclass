import test from 'node:test';
import assert from 'node:assert/strict';
import { pickFact } from '../../src/core/picker.js';
import { factsOf } from '../../src/core/facts.js';
import { NOON, record, seeded } from './helpers.js';

const all = (topic, box) =>
  Object.fromEntries(factsOf(topic).map((f) => [f.id, record({ box })]));

function sample(n, options) {
  const random = seeded(7);
  const counts = {};
  for (let i = 0; i < n; i += 1) {
    const { id } = pickFact({ topics: ['mul'], records: {}, now: NOON, random, ...options });
    counts[id] = (counts[id] ?? 0) + 1;
  }
  return counts;
}

test('a beginner sees only a small group of the easiest facts', () => {
  const counts = sample(500, {});
  assert.deepEqual(new Set(Object.keys(counts)), new Set(factsOf('mul').slice(0, 6).map((f) => f.id)));
});

test('new facts join only as earlier ones go well', () => {
  const [first, second, ...rest] = factsOf('mul');
  const stuck = { [first.id]: record({ box: 1 }), [second.id]: record({ box: 3 }) };
  const seen = Object.keys(sample(800, { records: stuck }));
  assert.ok(seen.includes(rest[4].id), 'one fact went well, so one more joins');
  assert.ok(!seen.includes(rest[5].id), 'but not two');
});

test('difficult facts appear clearly more often, mastered ones still sometimes', () => {
  const records = { ...all('mul', 5), 'mul:6x7': record({ box: 1 }), 'mul:3x4': record({ box: 3 }) };
  const counts = sample(1000, { records });
  assert.ok(counts['mul:6x7'] > counts['mul:3x4'] * 2);
  assert.ok(counts['mul:3x4'] > (counts['mul:2x2'] ?? 0) * 2);
  assert.ok(counts['mul:2x2'] > 0);
});

test('about a quarter of questions are well-known facts', () => {
  const records = all('mul', 5);
  for (const f of factsOf('mul').slice(0, 20)) records[f.id] = record({ box: 1 });
  const counts = sample(2000, { records });
  const known = Object.entries(counts).filter(([id]) => records[id].box === 5)
    .reduce((sum, [, n]) => sum + n, 0);
  assert.ok(known > 400 && known < 600, `known: ${known}`);
});

test('among known facts, the ones not seen for long come back first', () => {
  const records = all('mul', 5);
  records['mul:9x9'] = record({ box: 5, lastAt: NOON - 20 * 24 * 3600 * 1000 });
  const counts = sample(1000, { records });
  assert.ok(counts['mul:9x9'] > counts['mul:2x2'] * 3);
});

test('recently asked facts are avoided', () => {
  const recent = factsOf('mul').slice(0, 3).map((f) => f.id);
  const counts = sample(300, { recent });
  assert.ok(recent.every((id) => !(id in counts)));
});

test('works when everything is mastered', () => {
  assert.ok(Object.keys(sample(300, { records: all('mul', 5) })).length > 30);
});

test('mix takes about half of the questions from each topic', () => {
  const counts = sample(1000, { topics: ['add', 'mul'] });
  const add = Object.entries(counts).filter(([id]) => id.startsWith('add'))
    .reduce((sum, [, n]) => sum + n, 0);
  assert.ok(add > 430 && add < 570, `add: ${add}`);
});
