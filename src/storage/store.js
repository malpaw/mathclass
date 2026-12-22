// Loads and saves progress. `backend` is localStorage, or anything with the same methods.
import { factById } from '../core/facts.js';
import { STICKERS } from '../core/rewards.js';
import { defaultSettings, emptyState, VERSION } from '../core/state.js';

export const KEY = 'mathclass:progress';

const isObject = (v) => typeof v === 'object' && v !== null && !Array.isArray(v);
const isCount = (v) => Number.isInteger(v) && v >= 0;
const isDate = (v) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);

const validFact = (id, r) => Boolean(factById(id)) && isObject(r)
  && Number.isInteger(r.box) && r.box >= 1 && r.box <= 5
  && isCount(r.seen) && isCount(r.correct) && Number.isFinite(r.lastAt)
  && (r.promotedOn === null || isDate(r.promotedOn)) && typeof r.struggling === 'boolean'
  && Array.isArray(r.recent)
  && r.recent.every((x) => isObject(x) && typeof x.ok === 'boolean' && Number.isFinite(x.ms));

const validDay = (date, d) => isDate(date) && isObject(d)
  && isCount(d.answered) && isCount(d.correct) && isCount(d.rounds);

const keep = (object, valid) =>
  Object.fromEntries(Object.entries(isObject(object) ? object : {}).filter(([k, v]) => valid(k, v)));

function readSettings(raw) {
  const s = { ...defaultSettings() };
  if (!isObject(raw)) return s;
  if (Number.isFinite(raw.fastMs) && raw.fastMs >= 2000 && raw.fastMs <= 30_000) s.fastMs = raw.fastMs;
  if ([5, 10, 15, 20].includes(raw.roundLength)) s.roundLength = raw.roundLength;
  for (const name of ['sound', 'add', 'mul']) if (typeof raw[name] === 'boolean') s[name] = raw[name];
  if (!s.add && !s.mul) s.add = true;
  if (typeof raw.pin === 'string' && /^\d{4}$/.test(raw.pin)) s.pin = raw.pin;
  return s;
}

/** Checks everything, because the text may come from an edited file or an older version. */
function parse(text) {
  const raw = JSON.parse(text);
  if (!isObject(raw) || raw.version !== VERSION || !isCount(raw.stars)) {
    throw new Error('Not a Mathclass backup');
  }
  return {
    ...emptyState(),
    settings: readSettings(raw.settings),
    facts: keep(raw.facts, validFact),
    stars: raw.stars,
    stickers: keep(raw.stickers, (id, date) => STICKERS.some((s) => s.id === id) && isDate(date)),
    days: keep(raw.days, validDay),
  };
}

export function createStore(backend) {
  return {
    load() {
      let text = null;
      try {
        text = backend.getItem(KEY);
        return text === null ? emptyState() : parse(text);
      } catch {
        try {
          if (text !== null) backend.setItem(`${KEY}:damaged`, text);
        } catch { /* nothing more we can do */ }
        return emptyState();
      }
    },

    /** @returns {boolean} false if the browser refused to save */
    save(state) {
      try {
        backend.setItem(KEY, JSON.stringify(state));
        return true;
      } catch {
        return false;
      }
    },

    exportText: (state) =>
      JSON.stringify({ ...state, settings: { ...state.settings, pin: null } }, null, 2),

    importText: parse,
  };
}
