// The facts to learn. A fact ignores order: 3 x 7 and 7 x 3 are the same one.
// To add new kinds of problems, add groups here, listed from easy to hard.

/**
 * @typedef {'add' | 'mul'} Topic
 * @typedef {{ id: string, topic: Topic, a: number, b: number, answer: number }} Fact
 * @typedef {{ id: string, topic: Topic, key: number, factIds: string[] }} Group
 */

const SIGN = { add: '+', mul: 'x' };
const ADDITION_LIMITS = [6, 10, 13, 18]; // largest sum in each group
const TABLE_ORDER = [2, 1, 10, 5, 3, 4, 6, 7, 8, 9];

const idOf = (topic, a, b) => `${topic}:${Math.min(a, b)}${SIGN[topic]}${Math.max(a, b)}`;

function pairs(max) {
  const result = [];
  for (let a = 1; a <= max; a += 1) for (let b = a; b <= max; b += 1) result.push([a, b]);
  return result;
}

const makeFact = (topic, [a, b]) =>
  ({ id: idOf(topic, a, b), topic, a, b, answer: topic === 'add' ? a + b : a * b });

const byAnswer = (x, y) => x.answer - y.answer || x.a - y.a;

const additionGroups = ADDITION_LIMITS.map((limit, i) => {
  const above = ADDITION_LIMITS[i - 1] ?? 0;
  const facts = pairs(9).map((p) => makeFact('add', p))
    .filter((f) => f.answer > above && f.answer <= limit).sort(byAnswer);
  return { topic: 'add', key: limit, facts };
});

const tableGroups = TABLE_ORDER.map((n, i) => {
  const earlier = TABLE_ORDER.slice(0, i);
  const facts = pairs(10).map((p) => makeFact('mul', p))
    .filter((f) => (f.a === n || f.b === n) && !earlier.includes(f.a) && !earlier.includes(f.b))
    .sort(byAnswer);
  return { topic: 'mul', key: n, facts };
});

const allGroups = [...additionGroups, ...tableGroups];

/** @type {Fact[]} */
export const FACTS = allGroups.flatMap((g) => g.facts);

/** @type {Group[]} */
export const GROUPS = allGroups.map(({ topic, key, facts }) =>
  ({ id: `${topic}-${key}`, topic, key, factIds: facts.map((f) => f.id) }));

const index = new Map(FACTS.map((f) => [f.id, f]));

/** @returns {Fact | undefined} */
export const factById = (id) => index.get(id);
export const factFor = (topic, a, b) => index.get(idOf(topic, a, b));
export const factsOf = (topic) => FACTS.filter((f) => f.topic === topic);
