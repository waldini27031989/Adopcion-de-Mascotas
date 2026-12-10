import { expect, test, type Page } from '@playwright/test';

async function enterAs(page: Page, name: string) {
  await page.goto('/#/acceso');
  await expect(page.getByRole('heading', { name: 'Entra como…' })).toBeVisible();
  await page.getByRole('button', { name: new RegExp(name) }).click();
  await expect(page.getByRole('heading', { name: 'Explorar' })).toBeVisible();
}

/** Name of the pet at the front of the carousel. */
async function frontName(page: Page): Promise<string> {
  const label = await page.locator('[aria-roledescription="mascota"]').first().getAttribute('aria-label');
  return label!.split(': ')[1]!;
}

const queueSize = async (page: Page) => Number((await page.getByText(/^\d+ de \d+$/).textContent())!.split(' de ')[1]);

test('CA-010: «Pasar» with the keyboard survives a reload, but a new tab starts without passed pets', async ({ browser }) => {
  const context = await browser.newContext();
  const tab = await context.newPage();
  await enterAs(tab, 'Marta Rojas');
  await tab.goto('/#/explorar/exploracion');
  const total = await queueSize(tab);
  const first = await frontName(tab);

  await tab.getByRole('region', { name: 'Exploración de mascotas' }).focus();
  await tab.keyboard.press('p');
  // The passed pet stays in place while its stamp plays, then leaves.
  await expect.poll(() => frontName(tab)).not.toBe(first);
  expect(await queueSize(tab)).toBe(total - 1);

  await tab.reload();
  expect(await queueSize(tab)).toBe(total - 1);
  await expect(tab.locator(`[aria-label$=": ${first}"]`)).toHaveCount(0);

  const other = await context.newPage();
  await enterAs(other, 'Marta Rojas');
  await other.goto('/#/explorar/exploracion');
  expect(await queueSize(other)).toBe(total);
  await context.close();
});

test('CA-010: «Me gusta» with the keyboard lands in «Mis favoritos» and leaves the queue', async ({ browser }) => {
  const context = await browser.newContext();
  const tab = await context.newPage();
  await enterAs(tab, 'Marta Rojas');
  await tab.goto('/#/explorar/exploracion');
  const first = await frontName(tab);

  await tab.getByRole('region', { name: 'Exploración de mascotas' }).focus();
  await tab.keyboard.press('l');
  await expect(tab.getByText('Guardada en favoritos')).toBeVisible();
  await expect.poll(() => frontName(tab)).not.toBe(first);

  await tab.goto('/#/favoritos');
  await expect(tab.getByRole('article').getByText(first, { exact: true })).toBeVisible();
  await context.close();
});
