import { expect, test } from '@playwright/test';

test('calculator: a race gives the pace, the zones, a shared link and the card', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: '5 km' }).click();
  await page.getByRole('textbox', { name: 'Idő' }).fill('20:00');
  await expect(page.getByRole('textbox', { name: /Tempó/ })).toHaveValue('4:00');
  await page.getByRole('button', { name: 'Számold ki' }).click();

  await expect(page.getByText('Edzettségi pontszám')).toHaveCount(0);
  await expect(page.getByText('49,8', { exact: true })).toHaveCount(0);
  for (const [zone, pace] of [
    ['Könnyű futás', '5:08 - 5:39'],
    ['Maratoni tempó', '4:32 - 4:33'],
    ['Küszöbtempó', '4:16 - 4:28'],
    ['Intervallumos tempó', '3:51 - 4:01'],
    ['Ismétléses tempó', '3:37 - 3:43'],
  ] as const) {
    const card = page.getByRole('article', { name: new RegExp(zone) });
    await expect(card).toBeVisible();
    await expect(card).toContainText(pace);
  }
  await expect(page).toHaveURL(/\?calc=pace&km=5&t=1200$/);

  // Old race links still open with the zones.
  const shared = await page.context().newPage();
  await shared.goto('/?d=5000&t=1200');
  await expect(shared.getByRole('textbox', { name: /Tempó/ })).toHaveValue('4:00');
  await expect(shared.getByRole('article', { name: /Küszöb/ })).toContainText('4:16');

  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Kártya letöltése (PNG)' }).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe('tempozona-edzestempok.png');
  const stream = await file.createReadStream();
  const chunks: Buffer[] = [];
  for await (const c of stream) chunks.push(c as Buffer);
  const png = Buffer.concat(chunks);
  expect(png.subarray(1, 4).toString()).toBe('PNG');
  expect(png.readUInt32BE(16)).toBe(1080);
  expect(png.readUInt32BE(20)).toBe(1350);
});

test('pace tool: calculate a time and check the split table', async ({ page }) => {
  await page.goto('/');
  await page.locator('label', { hasText: /^Időt$/ }).click();
  await page.getByRole('button', { name: 'Félmaraton' }).click();
  await page.getByRole('textbox', { name: 'Tempó (perc/km)' }).fill('5:00');
  await expect(page.getByRole('textbox', { name: /Idő/ })).toHaveValue('1:45:29');

  await page.locator('label', { hasText: /^5 km$/ }).click();
  const rows = page.getByRole('table', { name: 'Részidők' }).locator('tbody tr');
  await expect(rows).toHaveCount(5);
  await expect(rows.nth(0)).toContainText('25:00');
  await expect(rows.nth(4)).toContainText('5:29');
  await expect(rows.nth(4)).toContainText('1:45:29');
  await expect(page).toHaveURL(/calc=time/);
});

test('a broken link falls back to the empty form with a message', async ({ page }) => {
  await page.goto('/?d=5000&t=1');
  await expect(page.getByRole('status')).toContainText('hibás');
  await expect(page.getByRole('heading', { name: 'Edzések' })).toHaveCount(0);
});

test('tabbing never leaves focus hidden behind the sticky header', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: '5 km' }).click();
  await page.getByRole('textbox', { name: 'Idő' }).fill('20:00');
  await page.getByRole('button', { name: 'Számold ki' }).click();
  await page.waitForTimeout(300); // let the scroll-into-view settle

  // getByRole('banner'): the page header only, not a zone card's own <header>.
  const header = page.getByRole('banner');
  const headerHeight = await header.evaluate((el) => el.getBoundingClientRect().bottom);
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press('Tab');
    const focused = page.locator(':focus');
    if ((await focused.count()) === 0) continue;
    if ((await header.locator(':focus').count()) > 0) continue; // the header's own controls
    // Poll rather than check once: the correction can take a tick to settle (it re-fires on
    // scrollend to catch the browser's own, separately-animated focus-into-view scroll).
    await expect
      .poll(
        async () => {
          const box = await focused.boundingBox();
          return !box || box.y >= headerHeight || box.y + box.height <= 0;
        },
        { message: `element obscured by header at Tab #${i}`, timeout: 1000 },
      )
      .toBe(true);
  }
});
