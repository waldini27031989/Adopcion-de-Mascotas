import { expect, test, type Page } from '@playwright/test';

async function enter(page: Page) {
  await page.goto('/#/acceso');
  await page.getByRole('button', { name: /Pablo Soliz/ }).click();
  await page.goto('/#/explorar/catalogo');
  await expect(page.getByRole('heading', { name: 'Explorar' })).toBeVisible();
}

test.describe('Filter sheet on narrow screens (VD-23)', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test('opens as a sheet, applies choices live and closes with the apply button', async ({ page }) => {
    await enter(page);
    await page.getByRole('button', { name: /^Filtros/ }).click();
    const sheet = page.getByRole('dialog', { name: 'Filtros' });
    await expect(sheet).toBeVisible();

    await sheet.getByText(/^Perro \(/).click();
    const apply = sheet.getByRole('button', { name: /^Ver \d+ mascota/ });
    await expect(apply).toBeVisible();
    // Touch target size of the apply button.
    expect((await apply.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await apply.click();

    await expect(sheet).toBeHidden();
    await expect(page.getByRole('list', { name: 'Filtros activos' })).toContainText('Perro');
  });

  test('closes with Esc and with a tap outside', async ({ page }) => {
    await enter(page);
    await page.getByRole('button', { name: /^Filtros/ }).click();
    await expect(page.getByRole('dialog', { name: 'Filtros' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeHidden();

    await page.getByRole('button', { name: /^Filtros/ }).click();
    await page.mouse.click(195, 20);
    await expect(page.getByRole('dialog')).toBeHidden();
  });
});

test.describe('Filters on wide screens', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('stay in the side column, with no sheet', async ({ page }) => {
    await enter(page);
    await expect(page.getByRole('radio', { name: /^Perro/ })).toBeVisible();
    await expect(page.getByRole('button', { name: /^Filtros/ })).toBeHidden();
  });
});
