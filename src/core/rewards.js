// Stars, levels and stickers.
import { MASTERED } from './boxes.js';
import { GROUPS } from './facts.js';

const FIXED_BONUS = 3;
const FIRST_LEVEL = 20;
const LEVEL_STEP = 5;

/** Stars for one answer. Fixing a fact that used to be missed is worth the most. */
export function starsFor(before, after, correct) {
  if (!correct) return 0;
  return before?.struggling && !after.struggling ? 1 + FIXED_BONUS : 1;
}

/** @returns {{ level: number, into: number, needed: number }} */
export function levelFor(stars) {
  let level = 1;
  let into = stars;
  let needed = FIRST_LEVEL;
  while (into >= needed) {
    into -= needed;
    needed += LEVEL_STEP;
    level += 1;
  }
  return { level, into, needed };
}

const LEVEL_PICTURES = ['🌙', '👩‍🚀', '🛰️', '👽', '☄️', '🛸', '🔭', '🤖', '🪐', '👾', '🌌', '🦖', '🐙', '🏆'];
const GROUP_PICTURES = {
  'add-6': '🐣', 'add-10': '🐱', 'add-13': '🦊', 'add-18': '🦁',
  'mul-1': '🐌', 'mul-2': '🚲', 'mul-3': '🐸', 'mul-4': '🚗', 'mul-5': '🖐️',
  'mul-6': '🐞', 'mul-7': '🌈', 'mul-8': '🕷️', 'mul-9': '🐉', 'mul-10': '💎',
};

/** @type {{ id: string, picture: string, level?: number, groupId?: string }[]} */
export const STICKERS = [
  ...LEVEL_PICTURES.map((picture, i) => ({ id: `level-${i + 2}`, picture, level: i + 2 })),
  ...GROUPS.map((g) => ({ id: `group-${g.id}`, picture: GROUP_PICTURES[g.id] ?? '⭐', groupId: g.id })),
];

const groupMastered = (groupId, facts) =>
  GROUPS.find((g) => g.id === groupId).factIds.every((id) => facts[id]?.box === MASTERED);

/** Stickers earned but not in the album yet. Once given, a sticker is never taken back. */
export function newStickers({ stars, facts, stickers }) {
  const { level } = levelFor(stars);
  return STICKERS.filter((s) => !stickers[s.id]
    && (s.level ? level >= s.level : groupMastered(s.groupId, facts)));
}
