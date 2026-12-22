import { readFile } from 'node:fs/promises';
import { button, expect, given, KEY, open, openParent, playCorrectly, test, then, when } from './helpers.js';

const fact = (over) => ({
  box: 1, seen: 4, correct: 1, recent: [{ ok: false, ms: 9000 }, { ok: true, ms: 7000 }],
  struggling: true, promotedOn: null, lastAt: Date.now(), ...over,
});

test('The parent view is behind a PIN chosen on the first visit', async ({ page }) => {
  await given('no PIN yet', () => open(page));
  await when('a parent chooses 1234', () => openParent(page));
  await then('the parent view opens', () =>
    expect(page.getByRole('heading', { name: 'Dla rodzica' })).toBeVisible());
  await then('next time a wrong PIN is refused and the right one accepted', async () => {
    await page.reload();
    await openParent(page, '9999');
    await expect(page.getByText('Zły PIN')).toBeVisible();
    await page.getByLabel('PIN').fill('1234');
    await button(page, 'Dalej').click();
    await expect(page.getByRole('heading', { name: 'Dla rodzica' })).toBeVisible();
  });
});

test('The parent sees which facts are difficult', async ({ page }) => {
  await given('trouble with 6 · 7', () => open(page, {
    settings: { pin: '1234' },
    facts: { 'mul:6x7': fact(), 'mul:2x2': fact({ box: 5, struggling: false }) },
  }));
  await when('the parent view is opened', () => openParent(page));
  await then('6 · 7 is listed as difficult and 2 · 2 is not', async () => {
    await expect(page.getByTestId('hardest')).toContainText('6 · 7');
    await expect(page.getByTestId('hardest')).toContainText('50%');
    await expect(page.getByTestId('hardest')).not.toContainText('2 · 2');
  });
  await then('the table marks it in both orders, with details on hover', async () => {
    await expect(page.locator('[data-fact="mul:6x7"][data-box="1"]')).toHaveCount(2);
    await page.locator('[data-fact="mul:6x7"]').first().hover();
    await expect(page.getByRole('tooltip')).toContainText('6 · 7');
  });
});

test('Settings change the game', async ({ page }) => {
  await given('the parent view', async () => {
    await open(page, { settings: { pin: '1234' } });
    await openParent(page);
  });
  await when('multiplication is switched off', () => page.getByLabel('Mnożenie').uncheck());
  await then('the last topic cannot be switched off', () =>
    expect(page.getByLabel('Dodawanie')).toBeDisabled());
  await then('only addition is left on the home screen', async () => {
    await button(page, 'Wróć').click();
    await expect(button(page, 'Dodawanie')).toBeVisible();
    await expect(button(page, 'Mnożenie')).toHaveCount(0);
    await expect(button(page, 'Mieszanka')).toHaveCount(0);
  });
});

test('Progress can be exported, reset and imported', async ({ page }) => {
  let file;
  await given('25 stars', async () => {
    await open(page, { stars: 25, settings: { pin: '1234' } });
    await openParent(page);
  });
  await when('progress is exported', async () => {
    const download = page.waitForEvent('download');
    await button(page, 'Zapisz kopię').click();
    file = await (await download).path();
    expect(JSON.parse(await readFile(file, 'utf8')).stars).toBe(25);
  });
  await when('progress is reset, after a confirmation', async () => {
    page.once('dialog', (d) => d.accept());
    await button(page, 'Usuń postępy').click();
    await expect.poll(() => page.evaluate((k) => JSON.parse(localStorage.getItem(k)).stars, KEY)).toBe(0);
  });
  await then('a wrong file is refused and changes nothing', async () => {
    await page.getByLabel('Wczytaj kopię').setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{}') });
    await expect(page.getByText('To nie jest kopia')).toBeVisible();
  });
  await then('importing the file brings the stars back and keeps the PIN', async () => {
    page.once('dialog', (d) => d.accept());
    await page.getByLabel('Wczytaj kopię').setInputFiles(file);
    await expect(page.getByText('Kopia wczytana')).toBeVisible();
    const saved = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)), KEY);
    expect(saved.stars).toBe(25);
    expect(saved.settings.pin).toBe('1234');
  });
});

test('Today’s practice shows up in the activity chart', async ({ page }) => {
  await given('a finished round of 5', async () => {
    await open(page, { settings: { pin: '1234' } });
    await button(page, 'Dodawanie').click();
    await playCorrectly(page, 1, 5);
    await button(page, 'Do bazy').click();
  });
  await when('the parent view is opened', () => openParent(page));
  await then('today has 5 answers', () =>
    expect(page.getByTestId('activity').locator('[data-answered="5"]')).toHaveCount(1));
});
