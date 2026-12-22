import { test as base, expect } from '@playwright/test';

export const KEY = 'mathclass:progress';
export const { step } = base;
export const given = (text, body) => step(`Given ${text}`, body);
export const when = (text, body) => step(`When ${text}`, body);
export const then = (text, body) => step(`Then ${text}`, body);

/** Every scenario also checks that nothing breaks and nothing leaves the computer. */
export const test = base.extend({
  page: async ({ page }, use) => {
    const problems = [];
    page.on('pageerror', (e) => problems.push(String(e)));
    page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()); });
    page.on('request', (r) => {
      if (!/^(http:\/\/localhost:8123|blob:|data:)/.test(r.url())) problems.push(`external: ${r.url()}`);
    });
    await use(page);
    expect(problems).toEqual([]);
  },
});
export { expect };

/** Opens the app with some saved progress. Settings default to short rounds. */
export async function open(page, { settings, ...state } = {}) {
  await page.goto('/favicon.svg');
  await page.evaluate(([key, value]) => localStorage.setItem(key, value), [KEY, JSON.stringify({
    version: 1, stars: 0, facts: {}, stickers: {}, days: {}, ...state,
    settings: { roundLength: 5, ...settings },
  })]);
  await page.goto('/');
}

export const question = (page) => page.getByTestId('question');
export const button = (page, name) => page.getByRole('button', { name, exact: true });

export async function readQuestion(page, n) {
  await expect(question(page)).toHaveAttribute('data-number', String(n));
  const text = (await question(page).textContent()).trim();
  const [, a, sign, b] = text.match(/^(\d+) ([+·]) (\d+)$/);
  const answer = sign === '+' ? +a + +b : a * b;
  return { answer, id: [Math.min(a, b), sign, Math.max(a, b)].join('') };
}

export async function click(page, number) {
  for (const digit of String(number)) await button(page, digit).click();
  await button(page, 'OK').click();
}

/** Plays from question `from` to `to`, all correct. Returns the facts asked. */
export async function playCorrectly(page, from, to) {
  const ids = [];
  for (let n = from; n <= to; n += 1) {
    const q = await readQuestion(page, n);
    ids.push(q.id);
    await click(page, q.answer);
  }
  return ids;
}

export const savedStars = (page) =>
  page.evaluate((key) => JSON.parse(localStorage.getItem(key)).stars, KEY);

export async function openParent(page, pin = '1234') {
  await button(page, 'Dla rodzica').click();
  await page.getByLabel('PIN').fill(pin);
  await button(page, 'Dalej').click();
}
