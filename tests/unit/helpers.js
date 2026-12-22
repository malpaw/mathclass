/** Small seeded generator (mulberry32), so "random" tests always repeat. */
export function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const DAY = 24 * 60 * 60 * 1000;
export const NOON = new Date(2026, 11, 22, 12).getTime();

export const record = (over = {}) => ({
  box: 3, seen: 1, correct: 1, recent: [{ ok: true, ms: 3000 }],
  struggling: false, promotedOn: '2026-12-01', lastAt: NOON - DAY, ...over,
});
