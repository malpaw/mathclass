import { button, click, expect, given, open, playCorrectly, question, readQuestion, savedStars, test, then, when } from './helpers.js';

test('A full round played with the mouse earns stars that survive a restart', async ({ page }) => {
  await given('a first visit', () => page.goto('/'));
  await when('all 10 additions are answered correctly', async () => {
    await button(page, 'Dodawanie').click();
    await playCorrectly(page, 1, 10);
  });
  await then('the summary shows 10 stars', () =>
    expect(page.getByTestId('round-stars')).toHaveText('10'));
  await then('the stars are still there after reopening the app', async () => {
    await page.reload();
    await expect(page.getByTestId('stars')).toHaveText('10');
  });
});

test('The keyboard works too', async ({ page }) => {
  await given('a round is in progress', async () => {
    await open(page);
    await button(page, 'Mnożenie').click();
  });
  await when('an answer is typed, corrected with Backspace and confirmed with Enter', async () => {
    const { answer } = await readQuestion(page, 1);
    await page.keyboard.type(`${answer}`);
    await page.keyboard.press('Backspace');
    await page.keyboard.type(`${answer}`.slice(-1));
    await page.keyboard.press('Enter');
  });
  await then('the next question appears', () => readQuestion(page, 2));
});

test('A wrong answer is explained, corrected and asked again', async ({ page }) => {
  let missed;
  await given('an addition round of 10 questions', async () => {
    await open(page, { settings: { roundLength: 10 } });
    await button(page, 'Dodawanie').click();
  });
  await when('the first answer is wrong', async () => {
    missed = await readQuestion(page, 1);
    await click(page, missed.answer + 1);
  });
  await then('the right number of dots is shown, without the result in digits', async () => {
    await expect(page.getByTestId('solution')).toHaveText('');
    await expect(page.locator('.message')).not.toContainText(/\d/);
    await expect(page.locator('.dot.a, .dot.b')).toHaveCount(missed.answer);
  });
  await then('another wrong answer does not move on', async () => {
    await click(page, missed.answer + 1);
    await expect(page.getByTestId('solution')).toBeVisible();
    await expect(page.getByTestId('solution')).toHaveText('');
    await expect(page.locator('.message')).toHaveText('Policz kropki jeszcze raz.');
    await expect(question(page)).toHaveAttribute('data-number', '1');
  });
  await then('typing the right answer moves on, but earns no star', async () => {
    await click(page, missed.answer);
    await readQuestion(page, 2);
    expect(await savedStars(page)).toBe(0);
  });
  await then('the problem returns after three other questions', async () => {
    const ids = await playCorrectly(page, 2, 10);
    expect(ids[3]).toBe(missed.id);
  });
});

test('A multiplication is explained as rows and columns', async ({ page }) => {
  await given('a multiplication round', async () => {
    await open(page);
    await button(page, 'Mnożenie').click();
  });
  const { answer } = await readQuestion(page, 1);
  await when('the answer is wrong', () => click(page, answer + 1));
  await then('there are as many dots as the result, and no numbers to read it from', async () => {
    await expect(page.locator('.dot.a')).toHaveCount(answer);
    await expect(page.getByTestId('solution')).toHaveText('');
  });
});

test('Leaving in the middle of a round keeps what was earned', async ({ page }) => {
  await given('two correct answers in a round', async () => {
    await open(page);
    await button(page, 'Dodawanie').click();
    await playCorrectly(page, 1, 2);
    await readQuestion(page, 3);
  });
  await when('the round is left', () => button(page, 'Zakończ').click());
  await then('home shows both stars', () => expect(page.getByTestId('stars')).toHaveText('2'));
});

test('An empty answer does nothing', async ({ page }) => {
  await given('a round', async () => {
    await open(page);
    await button(page, 'Dodawanie').click();
  });
  await when('OK is clicked without a number', () => button(page, 'OK').click());
  await then('the same question waits, with no explanation', async () => {
    await expect(page.getByTestId('solution')).toHaveCount(0);
    await readQuestion(page, 1);
  });
});

test('Everything needed in a round fits on a laptop screen', async ({ page }) => {
  await given('the largest picture is showing', async () => {
    const facts = {};
    const known = (id) => { facts[id] = { box: 5, seen: 1, correct: 1, recent: [], struggling: false, promotedOn: null, lastAt: Date.now() }; };
    for (let a = 1; a <= 10; a += 1) for (let b = a; b <= 10; b += 1) known(`mul:${a}x${b}`);
    facts['mul:10x10'] = { ...facts['mul:10x10'], box: 1 };
    await open(page, { facts, settings: { roundLength: 20 } });
    await button(page, 'Mnożenie').click();
    for (let n = 1; ; n += 1) {
      const q = await readQuestion(page, n);
      if (q.answer === 100) { await click(page, 1); break; }
      await click(page, q.answer);
    }
  });
  await then('there is nothing to scroll', async () => {
    await expect(page.locator('.dot.a')).toHaveCount(100);
    const overflow = await page.evaluate(() =>
      document.documentElement.scrollHeight - document.documentElement.clientHeight);
    expect(overflow).toBeLessThanOrEqual(0);
    await expect(button(page, 'OK')).toBeInViewport({ ratio: 1 });
  });
});
