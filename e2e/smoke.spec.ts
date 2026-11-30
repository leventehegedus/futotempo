import { expect, test } from '@playwright/test';

test('zones: enter a result, see paces, open the shared link, download the card', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('textbox', { name: 'perc' }).fill('20');
  await page.getByRole('textbox', { name: 'mp' }).fill('00');
  await page.getByRole('button', { name: 'Számold ki' }).click();

  await expect(page.getByRole('heading', { name: 'A becsült tempóid' })).toBeFocused();
  await expect(page.getByText('49,8', { exact: true })).toBeVisible();
  for (const [zone, pace] of [
    ['Könnyű', '5:08 - 5:39'],
    ['Maraton', '4:32 - 4:33'],
    ['Küszöb', '4:16 - 4:28'],
    ['Intervall', '3:51 - 4:01'],
    ['Gyorsasági', '3:37 - 3:43'],
  ] as const) {
    const card = page.getByRole('article', { name: new RegExp(zone) });
    await expect(card).toBeVisible();
    await expect(card).toContainText(pace);
  }
  await expect(page).toHaveURL(/\?d=5000&t=1200$/);

  // The shared link restores the result in a fresh page.
  const shared = await page.context().newPage();
  await shared.goto('/?d=5000&t=1200');
  await expect(shared.getByText('49,8', { exact: true })).toBeVisible();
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
  await page.getByRole('tab', { name: 'Tempó–idő–táv' }).click();
  await page.getByRole('button', { name: 'Félmaraton' }).click();
  await page.getByRole('textbox', { name: 'Tempó (/km)' }).fill('5:00');
  await expect(page.getByRole('textbox', { name: /Idő/ })).toHaveValue('1:45:29');

  await page.locator('label', { hasText: /^5 km$/ }).click();
  const rows = page.getByRole('table', { name: 'Részidők' }).locator('tbody tr');
  await expect(rows).toHaveCount(5);
  await expect(rows.nth(0)).toContainText('25:00');
  await expect(rows.nth(4)).toContainText('5:29');
  await expect(rows.nth(4)).toContainText('1:45:29');
  await expect(page).toHaveURL(/tool=tempo/);
});

test('a broken link falls back to the empty form with a message', async ({ page }) => {
  await page.goto('/?d=5000&t=1');
  await expect(page.getByRole('status')).toContainText('hibás');
  await expect(page.getByRole('heading', { name: 'A becsült tempóid' })).toHaveCount(0);
});
