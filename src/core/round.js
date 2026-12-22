// One round of questions, including the early return of missed facts.
import { factById } from './facts.js';
import { pickFact } from './picker.js';

const RETRY_AFTER = 4; // three other questions in between
const AVOID_LAST = 3;

/**
 * @param {{ topics: import('./facts.js').Topic[], length: number, random: () => number }} options
 */
export function createRound({ topics, length, random }) {
  const asked = [];
  const retries = new Map(); // question number -> fact id
  let done = 0;

  function choose(records, now) {
    const retry = retries.get(done);
    if (retry) {
      retries.delete(done);
      return factById(retry);
    }
    const following = retries.get(done + 1);
    const pending = [...retries.values()].filter((id) => id !== following);
    const previous = asked.slice(-AVOID_LAST);
    const recent = [...pending, ...previous.slice(0, -1), following, previous.at(-1)].filter(Boolean);
    return pickFact({ topics, records, now, random, recent });
  }

  function scheduleRetry(id) {
    for (const [slot, other] of retries) if (other === id) retries.delete(slot);
    const last = length - 1;
    let slot = Math.min(done + RETRY_AFTER, last);
    while (retries.has(slot)) slot += 1;
    // If it does not fit, its low box brings it back in the next round.
    if (slot <= last && slot > done + 1) retries.set(slot, id);
  }

  return {
    length,
    get done() { return done; },
    get finished() { return done >= length; },

    next(records, now) {
      const fact = choose(records, now);
      asked.push(fact.id);
      const swap = random() < 0.5;
      return { fact, left: swap ? fact.b : fact.a, right: swap ? fact.a : fact.b };
    },

    answered(correct) {
      if (!correct) scheduleRetry(asked.at(-1));
      done += 1;
    },
  };
}
