// Everything that is saved.

export const VERSION = 1;

export const defaultSettings = () => ({
  fastMs: 8000,
  roundLength: 10,
  sound: true,
  add: true,
  mul: true,
  /** @type {string | null} */
  pin: null,
});

export const emptyState = () => ({
  version: VERSION,
  settings: defaultSettings(),
  /** @type {Record<string, import('./boxes.js').FactRecord>} */
  facts: {},
  stars: 0,
  /** @type {Record<string, string>} sticker id -> day it was earned */
  stickers: {},
  /** @type {Record<string, { answered: number, correct: number, rounds: number }>} */
  days: {},
});
