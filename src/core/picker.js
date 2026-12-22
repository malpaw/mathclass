// Chooses the next fact: hard ones often, known ones sometimes, new ones gradually.
import { factsOf } from './facts.js';

const LEARNING_AT_ONCE = 6; // facts in boxes 1-2, or new, in play at the same time
const KNOWN_FROM = 4;
const KNOWN_SHARE = 0.25;
const WEIGHT = { 1: 16, 2: 8, 3: 4, 4: 2, 5: 1 };
const NEW_WEIGHT = 8;
const DAY_MS = 24 * 60 * 60 * 1000;

function weighted(items, weightOf, random) {
  const weights = items.map(weightOf);
  let left = random() * weights.reduce((sum, w) => sum + w, 0);
  for (let i = 0; i < items.length; i += 1) {
    left -= weights[i];
    if (left < 0) return items[i];
  }
  return items.at(-1);
}

/** Facts already met, plus just enough new ones to keep the learning group full. */
function inPlay(topic, records) {
  const facts = factsOf(topic);
  const met = facts.filter((f) => records[f.id]);
  const learning = met.filter((f) => records[f.id].box <= 2).length;
  const fresh = facts.filter((f) => !records[f.id]);
  return [...met, ...fresh.slice(0, Math.max(0, LEARNING_AT_ONCE - learning))];
}

/**
 * @param {{
 *   topics: import('./facts.js').Topic[],
 *   records: Record<string, import('./boxes.js').FactRecord>,
 *   now: number,
 *   random: () => number,
 *   recent?: string[]   // ids to avoid, the most important last
 * }} options
 */
export function pickFact({ topics, records, now, random, recent = [] }) {
  const topic = topics[Math.floor(random() * topics.length)];
  const all = inPlay(topic, records);

  let avoid = recent;
  let facts = all.filter((f) => !avoid.includes(f.id));
  while (facts.length === 0) {
    avoid = avoid.slice(1);
    facts = all.filter((f) => !avoid.includes(f.id));
  }

  const isKnown = (f) => (records[f.id]?.box ?? 0) >= KNOWN_FROM;
  const known = facts.filter(isKnown);
  const practising = facts.filter((f) => !isKnown(f));

  const useKnown = random() < KNOWN_SHARE;
  if (known.length > 0 && (useKnown || practising.length === 0)) {
    const days = (f) => Math.max(0, now - records[f.id].lastAt) / DAY_MS;
    return weighted(known, (f) => WEIGHT[records[f.id].box] * (1 + days(f)), random);
  }
  return weighted(practising, (f) => WEIGHT[records[f.id]?.box] ?? NEW_WEIGHT, random);
}
