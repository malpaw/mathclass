import test from 'node:test';
import assert from 'node:assert/strict';
import { levelFor, newStickers, starsFor, STICKERS } from '../../src/core/rewards.js';
import { GROUPS } from '../../src/core/facts.js';
import { record } from './helpers.js';

test('a correct answer earns a star, a wrong one costs nothing', () => {
  assert.equal(starsFor(undefined, record({ struggling: false }), true), 1);
  assert.equal(starsFor(record(), record({ struggling: true }), false), 0);
});

test('fixing a fact that used to be missed earns three extra stars', () => {
  const before = record({ box: 2, struggling: true });
  assert.equal(starsFor(before, record({ box: 3, struggling: false }), true), 4);
  assert.equal(starsFor(before, record({ box: 2, struggling: true }), true), 1);
});

test('levels need gradually more stars', () => {
  assert.deepEqual(levelFor(0), { level: 1, into: 0, needed: 20 });
  assert.deepEqual(levelFor(19), { level: 1, into: 19, needed: 20 });
  assert.deepEqual(levelFor(20), { level: 2, into: 0, needed: 25 });
  assert.deepEqual(levelFor(45), { level: 3, into: 0, needed: 30 });
});

test('the sticker album has unique ids, for levels and for every group', () => {
  assert.equal(new Set(STICKERS.map((s) => s.id)).size, STICKERS.length);
  assert.ok(GROUPS.every((g) => STICKERS.some((s) => s.groupId === g.id)));
});

test('reaching a level gives its sticker once', () => {
  const state = { stars: 20, facts: {}, stickers: {} };
  assert.deepEqual(newStickers(state).map((s) => s.id), ['level-2']);
  assert.deepEqual(newStickers({ ...state, stickers: { 'level-2': '2026-12-22' } }), []);
});

test('mastering a whole group gives its sticker', () => {
  const group = GROUPS.find((g) => g.id === 'mul-5');
  const facts = Object.fromEntries(group.factIds.map((id) => [id, record({ box: 5 })]));
  assert.deepEqual(newStickers({ stars: 0, facts, stickers: {} }).map((s) => s.groupId), ['mul-5']);
  facts[group.factIds[0]] = record({ box: 4 });
  assert.deepEqual(newStickers({ stars: 0, facts, stickers: {} }), []);
});
