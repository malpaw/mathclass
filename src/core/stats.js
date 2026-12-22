// Figures for the parent view.
import { dayKey } from './dates.js';
import { factById } from './facts.js';

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = sorted.length >> 1;
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

/** Accuracy and typical time over the last few answers, or null if never asked. */
export function factStats(record) {
  if (!record?.recent.length) return null;
  const { recent, box, seen } = record;
  return {
    box,
    seen,
    accuracy: recent.filter((r) => r.ok).length / recent.length,
    typicalMs: median(recent.map((r) => r.ms)),
  };
}

export function hardest(facts, limit) {
  return Object.entries(facts)
    .filter(([, record]) => record.box <= 2 || record.struggling)
    .map(([id, record]) => ({ fact: factById(id), ...factStats(record) }))
    .sort((x, y) => x.box - y.box || x.accuracy - y.accuracy || y.typicalMs - x.typicalMs)
    .slice(0, limit);
}

/** The last `count` days in order, with empty days filled in. */
export function activity(days, now, count) {
  const today = new Date(now);
  return Array.from({ length: count }, (_, i) => {
    const day = new Date(today.getFullYear(), today.getMonth(), today.getDate() - (count - 1 - i), 12);
    const date = dayKey(day.getTime());
    return { date, answered: 0, correct: 0, rounds: 0, ...days[date] };
  });
}

export const daysPlayed = (days) => Object.values(days).filter((d) => d.answered > 0).length;
