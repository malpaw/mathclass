import test from 'node:test';
import assert from 'node:assert/strict';
import { createRound } from '../../src/core/round.js';
import { seeded } from './helpers.js';

const newRound = (length = 10, seed = 3) =>
  createRound({ topics: ['add'], length, random: seeded(seed) });

/** Plays a round; `wrongAt` lists question numbers (from 0) to answer wrongly. */
function play(round, wrongAt = []) {
  const asked = [];
  while (!round.finished) {
    const q = round.next({}, 0);
    round.answered(!wrongAt.includes(asked.length));
    asked.push(q);
  }
  return asked;
}

test('a round has the requested number of questions', () => {
  assert.equal(play(newRound(10)).length, 10);
  assert.equal(play(newRound(5)).length, 5);
});

test('a question shows its fact in either order', () => {
  const questions = Array.from({ length: 20 }, (_, s) => play(newRound(10, s))).flat();
  assert.ok(questions.every((q) => Math.min(q.left, q.right) === q.fact.a
    && Math.max(q.left, q.right) === q.fact.b));
  assert.ok(questions.some((q) => q.left > q.right));
  assert.ok(questions.some((q) => q.left < q.right));
});

test('a fact answered wrongly returns after three other questions', () => {
  const asked = play(newRound(), [2]);
  assert.equal(asked[6].fact.id, asked[2].fact.id);
  assert.ok(asked.slice(3, 6).every((q) => q.fact.id !== asked[2].fact.id));
});

test('near the end it returns as the last question', () => {
  const asked = play(newRound(), [7]);
  assert.equal(asked[9].fact.id, asked[7].fact.id);
});

test('two misses near the end both fit or wait for the next round', () => {
  const asked = play(newRound(), [6, 7]);
  assert.equal(asked.length, 10);
  assert.equal(asked[9].fact.id, asked[6].fact.id);
});

test('the same fact is never asked twice in a row, whatever goes wrong', () => {
  for (let seed = 0; seed < 200; seed += 1) {
    const random = seeded(seed);
    const wrong = Array.from({ length: 10 }, (_, i) => i).filter(() => random() < 0.5);
    const asked = play(newRound(10, seed), wrong);
    asked.slice(1).forEach((q, i) => assert.notEqual(q.fact.id, asked[i].fact.id));
  }
});
