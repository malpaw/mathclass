import test from 'node:test';
import assert from 'node:assert/strict';
import { createStore, KEY } from '../../src/storage/store.js';
import { emptyState } from '../../src/core/state.js';
import { record } from './helpers.js';

function memory(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    map,
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  };
}

const played = () => ({ ...emptyState(), stars: 25, facts: { 'add:3+4': record() } });

test('a first visit starts empty', () => {
  assert.deepEqual(createStore(memory()).load(), emptyState());
});

test('saved progress is loaded again', () => {
  const backend = memory();
  assert.equal(createStore(backend).save(played()), true);
  assert.deepEqual(createStore(backend).load(), played());
});

test('unreadable data is kept aside rather than lost', () => {
  const backend = memory({ [KEY]: '{broken' });
  assert.deepEqual(createStore(backend).load(), emptyState());
  assert.equal(backend.map.get(`${KEY}:damaged`), '{broken');
});

test('missing settings get defaults, so older data keeps working', () => {
  const backend = memory({ [KEY]: JSON.stringify({ version: 1, stars: 3, settings: { sound: false } }) });
  const state = createStore(backend).load();
  assert.equal(state.stars, 3);
  assert.equal(state.settings.sound, false);
  assert.equal(state.settings.roundLength, 10);
});

test('a full or blocked storage is reported, not thrown', () => {
  const backend = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('full'); } };
  const store = createStore(backend);
  assert.deepEqual(store.load(), emptyState());
  assert.equal(store.save(played()), false);
});

test('export and import bring the same progress back, without the PIN', () => {
  const store = createStore(memory());
  const state = played();
  state.settings.pin = '1234';
  const text = store.exportText(state);
  assert.ok(!text.includes('1234'));
  const back = store.importText(text);
  assert.equal(back.settings.pin, null);
  assert.deepEqual(back.facts, state.facts);
  assert.equal(back.stars, 25);
});

test('import refuses files that are not a backup', () => {
  const store = createStore(memory());
  for (const bad of ['', 'hello', 'null', '[]', '{}', '{"version":99}', '{"version":1,"stars":"many"}']) {
    assert.throws(() => store.importText(bad), undefined, bad);
  }
});

test('import drops unknown facts and damaged records', () => {
  const store = createStore(memory());
  const text = JSON.stringify({
    version: 1, stars: 1,
    facts: { 'add:3+4': record(), 'add:99+1': record(), 'add:1+1': { box: 'x' }, 'add:1+2': record({ box: 9 }) },
  });
  assert.deepEqual(Object.keys(store.importText(text).facts), ['add:3+4']);
});
