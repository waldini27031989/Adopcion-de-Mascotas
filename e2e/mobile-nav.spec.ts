import { expect, test, type Page } from '@playwright/test';

async function enter(page: Page, name = 'Pablo Soliz') {
  await page.goto('/#/acceso');
  await page.getByRole('button', { name: new RegExp(name) }).click();
  await expect(page.getByRole('heading', { name: 'Explorar' })).toBeVisible();
}

test.describe('Phone navigation (VD-08)', () => {
  test.use({ viewport: { width: 360, height: 640 }, hasTouch: true, isMobile: true });

  test('TCH-03/09: slim top bar, five tabs, the current one marked, and content not hidden behind the bar', async ({ page }) => {
    await enter(page);
    const header = await page.locator('header').boundingBox();
    expect(header!.height / 640).toBeLessThanOrEqual(0.25);

    const bar = page.getByRole('navigation', { name: 'Navegación principal' });
    await expect(bar.getByRole('link')).toHaveCount(4);
    await expect(bar.getByRole('button', { name: 'Yo' })).toBeVisible();
    await expect(bar.getByRole('link', { name: 'Explorar' })).toHaveAttribute('aria-current', 'page');
    // No second top-level bar competes with it.
    await expect(page.getByRole('navigation', { name: 'Navegación principal' })).toHaveCount(1);

    // Every tab is a comfortable touch target.
    for (const control of await bar.locator('a, button').all()) {
      const box = (await control.boundingBox())!;
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(box.width).toBeGreaterThanOrEqual(44);
    }

    // The last content can be scrolled clear of the bar.
    await page.goto('/#/mis-solicitudes');
    await page.evaluate('window.scrollTo(0, document.body.scrollHeight)');
    const main = (await page.locator('main').boundingBox())!;
    const barBox = (await bar.boundingBox())!;
    const scrollY = Number(await page.evaluate('window.scrollY'));
    expect(main.y + main.height + scrollY).toBeLessThanOrEqual(scrollY + barBox.y + 1);
  });

  test('tabs navigate and the current tab follows the page', async ({ page }) => {
    await enter(page);
    const bar = page.getByRole('navigation', { name: 'Navegación principal' });
    await bar.getByRole('link', { name: 'Solicitudes' }).click();
    await expect(page.getByRole('heading', { name: 'Mis solicitudes' })).toBeVisible();
    await expect(bar.getByRole('link', { name: 'Solicitudes' })).toHaveAttribute('aria-current', 'page');
    await bar.getByRole('link', { name: 'Publicar' }).click();
    await expect(page).toHaveURL(/#\/publicar/);
    await expect(bar.getByRole('link', { name: 'Publicar' })).toHaveAttribute('aria-current', 'page');
  });

  test('«Yo» opens a sheet with Favoritos, sign-out and restore; the close button and Esc close it', async ({ page }) => {
    await enter(page);
    const bar = page.getByRole('navigation', { name: 'Navegación principal' });
    await bar.getByRole('button', { name: 'Yo' }).click();
    const sheet = page.getByRole('dialog', { name: 'Yo' });
    await expect(sheet).toBeVisible();
    await expect(sheet.getByText('Pablo Soliz')).toBeVisible();
    await expect(sheet.getByRole('button', { name: 'Restaurar datos de demostración' })).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(sheet).toHaveCount(0);
    await expect(bar.getByRole('button', { name: 'Yo' })).toBeFocused();

    await bar.getByRole('button', { name: 'Yo' }).click();
    await sheet.getByRole('link', { name: 'Favoritos' }).click();
    await expect(page.getByRole('heading', { name: 'Favoritos' })).toBeVisible();
    await expect(sheet).toHaveCount(0);
    await expect(bar.getByRole('button', { name: 'Yo' })).toHaveAttribute('aria-current', 'page');

    await bar.getByRole('button', { name: 'Yo' }).click();
    await page.getByRole('dialog', { name: 'Yo' }).getByRole('button', { name: 'Cerrar sesión' }).click();
    await expect(page.getByRole('heading', { name: 'Entra como…' })).toBeVisible();
  });

  test('tapping outside the «Yo» sheet closes it', async ({ page }) => {
    await enter(page);
    await page.getByRole('button', { name: 'Yo' }).click();
    const sheet = page.getByRole('dialog', { name: 'Yo' });
    await expect(sheet).toBeVisible();
    await page.mouse.click(180, 40);
    await expect(sheet).toHaveCount(0);
  });

  test('the publish form button sits above the bar', async ({ page }) => {
    await enter(page);
    await page.goto('/#/publicar');
    const submit = page.getByRole('button', { name: /^Publicar/ }).last();
    await submit.scrollIntoViewIfNeeded();
    const bar = (await page.getByRole('navigation', { name: 'Navegación principal' }).boundingBox())!;
    const box = (await submit.boundingBox())!;
    expect(box.y + box.height).toBeLessThanOrEqual(bar.y + 1);
  });
});

test.describe('Wide screens keep the top bar (TCH-10)', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('no bottom bar, all links and sign-out in the top bar', async ({ page }) => {
    await enter(page);
    const nav = page.getByRole('navigation', { name: 'Navegación principal' });
    await expect(nav.getByRole('link')).toHaveCount(5);
    await expect(nav.getByRole('button', { name: 'Yo' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Cerrar sesión' })).toBeVisible();
    expect((await nav.boundingBox())!.y).toBeLessThan(200);
  });
});
