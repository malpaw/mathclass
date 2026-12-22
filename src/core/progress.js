// Turns an answer into the next state. States are never modified in place.
import { applyAnswer, MASTERED } from './boxes.js';
import { dayKey } from './dates.js';
import { newStickers, starsFor } from './rewards.js';

const withDay = (state, now, change) => {
  const key = dayKey(now);
  const day = state.days[key] ?? { answered: 0, correct: 0, rounds: 0 };
  return { ...state, days: { ...state.days, [key]: change(day) } };
};

export function recordAnswer(state, { factId, correct, ms, now }) {
  const before = state.facts[factId];
  const after = applyAnswer(before, { correct, ms, now, fastMs: state.settings.fastMs });
  const stars = starsFor(before, after, correct);

  let next = withDay(state, now, (d) =>
    ({ ...d, answered: d.answered + 1, correct: d.correct + (correct ? 1 : 0) }));
  next = { ...next, stars: state.stars + stars, facts: { ...state.facts, [factId]: after } };

  const stickers = newStickers(next);
  const earned = Object.fromEntries(stickers.map((s) => [s.id, dayKey(now)]));
  next = { ...next, stickers: { ...next.stickers, ...earned } };

  return {
    state: next,
    stars,
    stickers,
    mastered: after.box === MASTERED && before?.box !== MASTERED,
  };
}

export const finishRound = (state, now) =>
  withDay(state, now, (d) => ({ ...d, rounds: d.rounds + 1 }));
