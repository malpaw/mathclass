import { button, expect, given, open, playCorrectly, test, then, when } from './helpers.js';

test('Reaching a level gives a sticker for the album', async ({ page }) => {
  await given('18 stars, two short of the next level', () => open(page, { stars: 18 }));
  await when('a round of 5 is answered correctly', async () => {
    await button(page, 'Dodawanie').click();
    await playCorrectly(page, 1, 5);
  });
  await then('the summary announces the level and the sticker', async () => {
    await expect(page.getByText('Nowy poziom: Księżyc')).toBeVisible();
    await expect(page.getByTestId('new-sticker')).toHaveCount(1);
  });
  await then('the album holds one sticker', async () => {
    await button(page, 'Album').click();
    await expect(page.locator('.sticker.earned')).toHaveCount(1);
  });
});

test('Another round starts straight from the summary', async ({ page }) => {
  await given('a finished round', async () => {
    await open(page);
    await button(page, 'Mieszanka').click();
    await playCorrectly(page, 1, 5);
  });
  await when('another round is chosen', () => button(page, 'Jeszcze raz').click());
  await then('a new round begins', () => playCorrectly(page, 1, 1));
});
