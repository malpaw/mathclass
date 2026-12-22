import test from 'node:test';
import assert from 'node:assert/strict';
import { applyAnswer } from '../../src/core/boxes.js';
import { DAY, NOON, record } from './helpers.js';

const answer = (rec, over = {}) =>
  applyAnswer(rec, { correct: true, ms: 3000, now: NOON, fastMs: 8000, ...over });

test('a brand-new fact answered fast goes straight to box 3', () => {
  assert.equal(answer(undefined).box, 3);
});

test('a brand-new fact answered slowly goes to box 2, wrongly to box 1', () => {
  assert.equal(answer(undefined, { ms: 20000 }).box, 2);
  assert.equal(answer(undefined, { correct: false }).box, 1);
});

test('correct and fast moves up one box', () => {
  assert.equal(answer(record({ box: 1 })).box, 2);
  assert.equal(answer(record({ box: 3 })).box, 4);
  assert.equal(answer(record({ box: 5 })).box, 5);
});

test('exactly the time limit still counts as fast', () => {
  assert.equal(answer(record({ box: 3 }), { ms: 8000 }).box, 4);
  assert.equal(answer(record({ box: 3 }), { ms: 8001 }).box, 3);
});

test('correct but slow moves up only as far as box 3, and never moves down', () => {
  assert.equal(answer(record({ box: 1 }), { ms: 9000 }).box, 2);
  assert.equal(answer(record({ box: 2 }), { ms: 9000 }).box, 3);
  assert.equal(answer(record({ box: 5 }), { ms: 9000 }).box, 5);
});

test('wrong moves down two boxes but never below 1', () => {
  assert.equal(answer(record({ box: 5 }), { correct: false }).box, 3);
  assert.equal(answer(record({ box: 2 }), { correct: false }).box, 1);
});

test('mastery needs a later day than the previous move up', () => {
  const four = answer(record({ box: 3 }));
  assert.equal(four.box, 4);
  const sameDay = answer(four, { now: NOON + 60_000 });
  assert.equal(sameDay.box, 4);
  assert.equal(answer(sameDay, { now: NOON + DAY }).box, 5);
});

test('counts, last date and the last 10 answers are kept', () => {
  let rec;
  for (let i = 0; i < 12; i += 1) rec = answer(rec, { correct: i !== 11, ms: 1000 + i });
  assert.equal(rec.seen, 12);
  assert.equal(rec.correct, 11);
  assert.equal(rec.lastAt, NOON);
  assert.equal(rec.recent.length, 10);
  assert.deepEqual(rec.recent.at(-1), { ok: false, ms: 1011 });
});

test('answer time is capped, so a walk to the kitchen does not spoil the stats', () => {
  assert.equal(answer(undefined, { ms: 900_000 }).recent[0].ms, 60_000);
});

test('a missed fact is struggling until it climbs back to box 3', () => {
  const missed = answer(record({ box: 3 }), { correct: false });
  assert.equal(missed.box, 1);
  assert.equal(missed.struggling, true);
  const two = answer(missed);
  assert.equal(two.struggling, true);
  assert.equal(answer(two).struggling, false);
});

test('a missed fact that lands in box 3 needs one more good answer', () => {
  const missed = answer(record({ box: 5 }), { correct: false });
  assert.equal(missed.struggling, true);
  assert.equal(answer(missed).struggling, false);
});

test('the original record is not modified', () => {
  const rec = Object.freeze({ ...record(), recent: Object.freeze([]) });
  assert.doesNotThrow(() => answer(rec));
});
