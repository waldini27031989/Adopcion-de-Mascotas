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

  test('open from a button beside the title, in a popover anchored to it', async ({ page }) => {
    await enter(page);
    const title = page.getByRole('heading', { name: 'Explorar' });
    const trigger = page.getByRole('button', { name: /^Filtros/ });
    const [titleBox, triggerBox] = [await title.boundingBox(), await trigger.boundingBox()];
    expect(triggerBox!.x).toBeGreaterThan(titleBox!.x + titleBox!.width);
    expect(Math.abs(triggerBox!.y + triggerBox!.height / 2 - (titleBox!.y + titleBox!.height / 2))).toBeLessThan(24);

    await trigger.click();
    const dialog = page.getByRole('dialog', { name: 'Filtros' });
    await dialog.getByText(/^Perro \(/).click();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(page.getByRole('list', { name: 'Filtros activos' })).toContainText('Perro');
    await expect(trigger).toBeFocused();

    // The popover hangs under the button, right-aligned, and the page behind stays usable.
    await trigger.click();
    const box = (await dialog.boundingBox())!;
    expect(box.y).toBeGreaterThanOrEqual(triggerBox!.y + triggerBox!.height);
    expect(Math.abs(box.x + box.width - (triggerBox!.x + triggerBox!.width))).toBeLessThan(2);
    await page.mouse.click(300, 600);
    await expect(dialog).toBeHidden();
  });
});

test.describe('Last Explore view', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('opens exploration by default and remembers the view per tab', async ({ page }) => {
    await page.goto('/#/acceso');
    await page.getByRole('button', { name: /Pablo Soliz/ }).click();
    await page.goto('/#/explorar');
    await expect(page).toHaveURL(/#\/explorar\/exploracion/);

    await page.getByRole('link', { name: 'Mapa' }).click();
    await expect(page).toHaveURL(/#\/explorar\/mapa/);
    await page.goto('/#/favoritos');
    await page.goto('/#/explorar');
    await expect(page).toHaveURL(/#\/explorar\/mapa/);

    await page.reload();
    await expect(page).toHaveURL(/#\/explorar\/mapa/);
  });

  test('the profile back link returns to the view the pet was opened from', async ({ page }) => {
    await page.goto('/#/acceso');
    await page.getByRole('button', { name: /Pablo Soliz/ }).click();
    await page.goto('/#/explorar/exploracion');
    await expect(page.getByRole('region', { name: 'Exploración de mascotas' })).toBeVisible();
    await page.goto('/#/mascotas/pet-luna'); // the tab keeps its last view across the profile
    await page.getByRole('link', { name: /Volver a explorar/ }).click();
    await expect(page).toHaveURL(/#\/explorar\/exploracion/);
  });

  test('puts the view switcher after the filters button', async ({ page }) => {
    await enter(page);
    const filters = (await page.getByRole('button', { name: /^Filtros/ }).boundingBox())!;
    const switcher = (await page.getByRole('navigation', { name: 'Vista' }).boundingBox())!;
    expect(switcher.x).toBeGreaterThan(filters.x + filters.width);
  });
});
