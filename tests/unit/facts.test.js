import test from 'node:test';
import assert from 'node:assert/strict';
import { FACTS, GROUPS, factById, factFor, factsOf } from '../../src/core/facts.js';

test('addition covers every pair of one-digit numbers from 1+1 to 9+9', () => {
  const add = factsOf('add');
  assert.equal(add.length, 45);
  assert.ok(add.every((f) => f.a >= 1 && f.b <= 9 && f.a <= f.b && f.answer === f.a + f.b));
  assert.equal(factById('add:9+9').answer, 18);
});

test('multiplication covers the table up to 10 x 10', () => {
  const mul = factsOf('mul');
  assert.equal(mul.length, 55);
  assert.ok(mul.every((f) => f.a >= 1 && f.b <= 10 && f.a <= f.b && f.answer === f.a * f.b));
  assert.equal(factById('mul:10x10').answer, 100);
});

test('order does not matter: 7x3 and 3x7 are one fact', () => {
  assert.equal(factFor('mul', 7, 3), factFor('mul', 3, 7));
  assert.equal(factFor('add', 9, 2).id, 'add:2+9');
});

test('ids are unique and every fact belongs to exactly one group', () => {
  assert.equal(new Set(FACTS.map((f) => f.id)).size, 100);
  const grouped = GROUPS.flatMap((g) => g.factIds);
  assert.equal(grouped.length, 100);
  assert.equal(new Set(grouped).size, 100);
});

test('facts are listed from easy to hard', () => {
  const sums = factsOf('add').map((f) => f.answer);
  assert.ok(Math.max(...sums.slice(0, 9)) <= 6);
  assert.equal(sums.at(-1), 18);
  const mul = factsOf('mul');
  assert.ok(mul.slice(0, 10).every((f) => f.a === 2 || f.b === 2));
  assert.ok(mul.slice(-10).every((f) => f.a >= 6));
});
