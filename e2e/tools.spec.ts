import { expect, test } from '@playwright/test';

test('header reaches the tools, and each tool page loads directly', async ({ page }) => {
  // Wide screen: direct links, no menu.
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Eszközök' })).toBeHidden();
  await page
    .getByRole('navigation', { name: 'Fő navigáció' })
    .getByRole('link', { name: 'Pulzuszónák' })
    .click();
  await expect(page).toHaveURL(/\/pulzus$/);
  // Narrow screen: the menu.
  await page.setViewportSize({ width: 800, height: 900 });
  await page.getByRole('button', { name: 'Eszközök' }).click();
  await page.getByRole('menuitem', { name: 'További kalkulátorok' }).click();
  await expect(page).toHaveURL(/\/kalkulatorok$/);
  await page.getByRole('link', { name: /Kalóriabecslés/ }).click();
  await expect(page).toHaveURL(/\/kaloria$/);
  for (const [path, heading] of [
    ['/idojaras', 'Meleg van?'],
    ['/vo2max', 'Két becslés'],
    ['/kaloria', 'Mennyi energiát'],
  ] as const) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toContainText(heading);
  }
});

test('coaching page is in the menu; the coaching block sits under the band on other pages', async ({
  page,
}) => {
  await page.goto('/pulzus');
  await expect(page.getByRole('link', { name: 'Hogyan számolunk?' })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Segítsek a felkészülésben?' })).toBeVisible();
  await page.getByRole('link', { name: 'Edzéstervezés' }).click();
  await expect(page).toHaveURL(/\/edzestervezes$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Edzéstervezés');
  await expect(page.getByRole('heading', { name: 'Segítsek a felkészülésben?' })).toHaveCount(1);
});

test('heart rate zones: Karvonen zone 2 for age 35, resting 55', async ({ page }) => {
  await page.goto('/pulzus');
  await page.getByRole('textbox', { name: 'Életkor (év)' }).fill('35');
  await page.locator('label', { hasText: 'Karvonen' }).click();
  await page.getByRole('textbox', { name: /Nyugalmi pulzus/ }).fill('55');
  await expect(page.locator('main')).not.toContainText('184');
  await page.getByRole('button', { name: 'Számold ki' }).click();
  await expect(page.locator('main')).toContainText('184');
  await expect(page.locator('li', { hasText: '2-es zóna' })).toContainText('132–145');
  expect(page.url()).not.toContain('?');
  expect(await page.evaluate(() => Object.keys(localStorage))).toEqual([]);
});

test('weather: 25 °C and 60 % gives a 2–3 % slowdown range', async ({ page }) => {
  await page.goto('/idojaras');
  await page.getByRole('textbox', { name: 'Hőmérséklet (°C)' }).fill('25');
  await page.getByRole('textbox', { name: 'Relatív páratartalom (%)' }).fill('60');
  await page.getByRole('textbox', { name: 'Tervezett tempó (perc/km)' }).fill('5:00');
  await page.getByRole('button', { name: 'Számold ki' }).click();
  await expect(page.locator('main')).not.toContainText('16,7'); // dew point is not shown
  await expect(page.locator('main')).toContainText('2–3');
  await expect(page.locator('main')).toContainText('5:06–5:09');
});

test('VO2max: the Cooper card shows its result after "Számold ki"', async ({ page }) => {
  await page.goto('/vo2max');
  const card = page.getByRole('region', { name: /Cooper/ });
  await card.getByRole('textbox').fill('3000');
  await expect(card).not.toContainText('55,8');
  await card.getByRole('button', { name: 'Számold ki' }).click();
  await expect(card).toContainText('55,8');
});

test('gradient: 5:00/km at +5 % is about 3:50/km on the level, 30,3 % harder', async ({ page }) => {
  await page.goto('/lejto');
  await page.getByRole('textbox', { name: /Tempó/ }).fill('5:00');
  // Elevation per km is the default: 50 m/km is a 5 % slope.
  await page.getByRole('textbox', { name: /Szintkülönbség/ }).fill('50');
  await page.getByRole('button', { name: 'Számold ki' }).click();
  await expect(page.locator('main')).toContainText('3:50');
  await expect(page.locator('main')).toContainText('30,3');
  await page.getByRole('textbox', { name: /Szintkülönbség/ }).fill('500');
  await expect(page.getByRole('button', { name: 'Számold ki' })).toBeDisabled();
  await page.locator('label', { hasText: 'Lejtő meredeksége' }).click();
  await expect(page.getByRole('button', { name: 'Számold ki' })).toBeEnabled();
  await page.getByRole('textbox', { name: /Lejtő/ }).fill('5');
  await expect(page.locator('main')).toContainText('3:50');
});

test('age grading: male 40, 10 km in 45:00 scores 60,9 %, equivalent 43:21', async ({ page }) => {
  await page.goto('/korosztaly');
  await page.getByRole('textbox', { name: /Életkor/ }).fill('40');
  await page.getByRole('button', { name: '10 km' }).click();
  await page.getByRole('textbox', { name: 'Idő' }).fill('45:00');
  await page.getByRole('button', { name: 'Számold ki' }).click();
  await expect(page.locator('main')).toContainText('60,9');
  await expect(page.locator('main')).toContainText('43:21');
  // The same score at other distances: the 10 km row is the entered time, and all 8 rows are there.
  await expect(page.getByRole('row', { name: /^10 km/ })).toContainText('45:00');
  await expect(page.locator('table tbody tr')).toHaveCount(8);
  await page.getByRole('textbox', { name: /Életkor/ }).fill('4');
  await expect(page.getByRole('button', { name: 'Számold ki' })).toBeDisabled();
});

test('weather: sun alone gives a warning without temperature', async ({ page }) => {
  await page.goto('/idojaras');
  await page.locator('label', { hasText: 'Erős napsütés' }).click();
  await page.getByRole('button', { name: 'Számold ki' }).click();
  await expect(page.getByRole('heading', { name: 'Amire még figyelj' })).toBeVisible();
  await expect(page.locator('main')).toContainText('Erős napon a test jobban melegszik');
  await expect(page.getByRole('heading', { name: 'Becslés a mai körülményekre' })).toHaveCount(0);
});

test('calories: Keytel man 150 bpm, 70 kg, 35 y, 60 min', async ({ page }) => {
  await page.goto('/kaloria');
  await page.locator('label', { hasText: 'Átlagpulzus alapján' }).click();
  await page.getByRole('textbox', { name: 'Testsúly (kg)' }).fill('70');
  await page.getByRole('textbox', { name: 'Életkor (év)' }).fill('35');
  await page.getByRole('textbox', { name: 'Átlagpulzus' }).fill('150');
  await page.getByRole('textbox', { name: 'Időtartam' }).fill('1:00:00');
  await page.getByRole('button', { name: 'Számold ki' }).click();
  await expect(page.locator('main')).toContainText('798');
  await expect(page.locator('main')).toContainText('868');
  await expect(page.locator('main')).toContainText('14,46');
});
