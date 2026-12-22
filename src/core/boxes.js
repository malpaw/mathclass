// Moves a fact between boxes 1 (hard or new) and 5 (mastered) after an answer.
import { dayKey } from './dates.js';

export const MASTERED = 5;
const FLUENT_FROM = 3; // slow answers cannot climb above this box
const RECENT = 10;
const MAX_MS = 60_000;

/**
 * @typedef {{
 *   box: number, seen: number, correct: number,
 *   recent: { ok: boolean, ms: number }[],
 *   struggling: boolean,          // missed, and not back to box 3 since
 *   promotedOn: string | null,    // day of the last move up
 *   lastAt: number
 * }} FactRecord
 */

function nextBox(record, correct, fast, today) {
  if (!record) return correct ? (fast ? 3 : 2) : 1;
  const { box } = record;
  if (!correct) return Math.max(1, box - 2);
  if (!fast) return Math.max(box, Math.min(FLUENT_FROM, box + 1));
  // One good session is not lasting knowledge: mastery needs another day.
  if (box === MASTERED - 1 && record.promotedOn === today) return box;
  return Math.min(MASTERED, box + 1);
}

/**
 * @param {FactRecord | undefined} record
 * @param {{ correct: boolean, ms: number, now: number, fastMs: number }} answer
 * @returns {FactRecord}
 */
export function applyAnswer(record, { correct, ms, now, fastMs }) {
  const today = dayKey(now);
  const box = nextBox(record, correct, ms <= fastMs, today);
  const movedUp = correct && box > (record?.box ?? 0);
  return {
    box,
    seen: (record?.seen ?? 0) + 1,
    correct: (record?.correct ?? 0) + (correct ? 1 : 0),
    recent: [...(record?.recent ?? []), { ok: correct, ms: Math.min(ms, MAX_MS) }].slice(-RECENT),
    struggling: correct ? Boolean(record?.struggling) && box < FLUENT_FROM : true,
    promotedOn: movedUp ? today : record?.promotedOn ?? null,
    lastAt: now,
  };
}
