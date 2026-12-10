import { expect, test, type Page } from '@playwright/test';

async function enterExploration(page: Page) {
  await page.goto('/#/acceso');
  await page.getByRole('button', { name: /Marta Rojas/ }).click();
  await expect(page.getByRole('heading', { name: 'Explorar' })).toBeAttached();
  await page.goto('/#/explorar/exploracion');
  await expect(page.getByRole('region', { name: 'Exploración de mascotas' })).toBeVisible();
}

/** The card in front: the first mounted slot of the carousel. */
const frontCard = (page: Page) => page.locator('[aria-roledescription="mascota"]').first();

for (const [width, height] of [
  [360, 640],
  [390, 844],
  [430, 932],
] as const) {
  test(`A1 ${width}x${height}: the card fills the screen and its three actions are visible without scrolling`, async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true });
    const page = await context.newPage();
    await enterExploration(page);
    const card = (await frontCard(page).boundingBox())!;
    expect(card.width).toBeGreaterThanOrEqual(width * 0.75);
    expect(card.height).toBeGreaterThan(height * 0.4);
    const front = frontCard(page);
    for (const name of [/^Pasar:/, /^Me gusta:/, /^Quiero adoptar$/]) {
      const box = (await front.getByRole('button', { name }).boundingBox())!;
      expect(box.height).toBeGreaterThanOrEqual(56 - 1);
      // Inside the card and above the bottom bar.
      expect(box.y + box.height).toBeLessThanOrEqual(card.y + card.height);
      expect(box.y + box.height).toBeLessThan(height - 72);
    }
    await context.close();
  });
}

test('A2 1440x900: the front card is large and the neighbors show their photo', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  await enterExploration(page);
  const stage = (await page.getByRole('region', { name: 'Exploración de mascotas' }).boundingBox())!;
  const card = (await frontCard(page).boundingBox())!;
  expect(card.width / stage.width).toBeGreaterThanOrEqual(0.38);
  // Side cards are on screen, to the right of the front one.
  const next = (await page.locator('[aria-roledescription="mascota"]').nth(1).boundingBox())!;
  expect(next.x).toBeGreaterThan(card.x);
  expect(next.x).toBeLessThan(card.x + card.width);
  await page.getByRole('button', { name: 'Mascota siguiente' }).click();
  await expect(page.getByText('2 de 7', { exact: false }).first()).toBeAttached();
  await context.close();
});

test('tapping the card opens the profile, and the stamp shows after «Me gusta»', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const page = await context.newPage();
  await enterExploration(page);
  await frontCard(page).getByRole('button', { name: /^Me gusta:/ }).click();
  await expect(page.locator('.animate-stamp')).toBeVisible();
  await frontCard(page).getByRole('button', { name: /Ver perfil/ }).click();
  await expect(page).toHaveURL(/#\/.*mascotas\//);
  await context.close();
});

test('A3 1440x900: full screen covers the window, keeps the actions working and Esc leaves it', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  await enterExploration(page);
  await page.getByRole('button', { name: 'Pantalla completa' }).click();
  const stage = page.getByRole('region', { name: 'Exploración de mascotas' });
  const box = (await stage.locator('..').boundingBox())!;
  expect(box).toMatchObject({ x: 0, y: 0, width: 1440, height: 900 });
  await page.screenshot({ path: process.env.SHOT ?? '/tmp/fs.png' });
  // The request dialog still opens above the full-screen stage.
  await frontCard(page).getByRole('button', { name: /Quiero adoptar/ }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(page.getByRole('button', { name: 'Salir de pantalla completa' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Pantalla completa' })).toBeVisible();
  const after = (await stage.boundingBox())!;
  expect(after.height).toBeLessThan(900);
  await context.close();
});
