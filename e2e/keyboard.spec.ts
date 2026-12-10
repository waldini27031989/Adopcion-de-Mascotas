import { expect, test, type Page } from '@playwright/test';

// Texts as shown to the user (i18n/es.ts).
const HEADING_ACCESS = 'Entra como…';

/** Accessible-ish label of the focused element: aria-label, then visible text, then label text. */
async function focusedLabel(page: Page): Promise<string> {
  const focused = page.locator(':focus');
  if ((await focused.count()) === 0) return '';
  return focused.first().evaluate((el) => {
    if (el.tagName === 'BODY') return '';
    const labelled = el.getAttribute('aria-label') ?? el.textContent ?? '';
    const fromLabels = (el as unknown as { labels?: ArrayLike<{ textContent: string | null }> }).labels?.[0]?.textContent ?? '';
    return `${labelled} ${fromLabels}`.replace(/\s+/g, ' ').trim();
  });
}

/** Presses Tab until the focused element matches `target`; fails if it is not reachable. */
async function tabTo(page: Page, target: RegExp, maxPresses = 80) {
  for (let i = 0; i < maxPresses; i++) {
    await page.keyboard.press('Tab');
    if (target.test(await focusedLabel(page))) return;
  }
  throw new Error(`Not reachable with Tab: ${target}`);
}

test('keyboard only: choose a user, open a pet, send an adoption request and see it pending', async ({ browser }) => {
  const context = await browser.newContext();
  const page = await context.newPage();

  await page.goto('/#/acceso');
  await expect(page.getByRole('heading', { name: HEADING_ACCESS })).toBeVisible();

  await tabTo(page, /Pablo Soliz/);
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Explorar' })).toBeVisible();

  await page.goto('/#/mascotas/pet-luna');
  await expect(page.getByRole('heading', { level: 1, name: 'Luna' })).toBeVisible();

  // Inside the app shell the first Tab stop is the skip link.
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Saltar al contenido' })).toBeFocused();

  await tabTo(page, /Quiero adoptar/);
  // The focus ring must be visible on the focused control.
  const outline = await page.locator(':focus').first().evaluate((el) => {
    const style = el.ownerDocument.defaultView!.getComputedStyle(el);
    return { width: parseFloat(style.outlineWidth), style: style.outlineStyle };
  });
  expect(outline.style).not.toBe('none');
  expect(outline.width).toBeGreaterThan(0);
  await page.keyboard.press('Enter');

  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  // Focus moved inside the dialog.
  expect(await page.locator(':focus').first().evaluate((el) => !!el.closest('[role="dialog"]'))).toBe(true);

  await tabTo(page, /^Mensaje/);
  await page.keyboard.type('Tengo patio y tiempo');
  await tabTo(page, /Enviar solicitud/);
  await page.keyboard.press('Enter');

  await expect(page.getByText('Tu solicitud está pendiente. El responsable la revisará.')).toBeVisible();
  await context.close();
});

test('keyboard only: Escape closes the adoption dialog and nothing is sent', async ({ browser }) => {
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto('/#/acceso');
  await tabTo(page, /Pablo Soliz/);
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Explorar' })).toBeVisible();

  await page.goto('/#/mascotas/pet-luna');
  await tabTo(page, /Quiero adoptar/);
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog')).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByText('Tu solicitud está pendiente.')).toHaveCount(0);
  await context.close();
});
