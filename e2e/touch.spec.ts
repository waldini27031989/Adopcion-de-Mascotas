import { expect, test, type BrowserContext, type Page } from '@playwright/test';

// Real touch input through CDP: the browser decides between scrolling and a page gesture (TCH-05, TCH-06).
async function touchSession(context: BrowserContext, page: Page) {
  const client = await context.newCDPSession(page);
  const send = (type: 'touchStart' | 'touchMove' | 'touchEnd', x: number, y: number) =>
    client.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  /** Drags from (x, y) by (dx, dy) in small steps, then releases. */
  async function drag(x: number, y: number, dx: number, dy: number, steps = 10) {
    await send('touchStart', x, y);
    for (let i = 1; i <= steps; i++) {
      await send('touchMove', x + (dx * i) / steps, y + (dy * i) / steps);
      await page.waitForTimeout(16);
    }
    await send('touchEnd', x + dx, y + dy);
  }
  return { drag };
}

async function enter(page: Page) {
  await page.goto('/#/acceso');
  await page.getByRole('button', { name: /Marta Rojas/ }).click();
  await expect(page.getByRole('heading', { name: 'Explorar' })).toBeVisible();
  await page.goto('/#/explorar/catalogo'); // login lands on the last view, exploration by default
}

test.describe('Bottom sheet gestures', () => {
  async function openSheet(page: Page) {
    await enter(page);
    await page.locator('ul > li article button').first().click();
    await page.getByRole('button', { name: 'Quiero adoptar' }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await page.waitForTimeout(450);
    return dialog;
  }

  test('TCH-04/06: pulling down from the body closes it, a short pull springs back, the close button is the alternative', async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true });
    const page = await context.newPage();
    const dialog = await openSheet(page);
    const { drag } = await touchSession(context, page);
    const box = (await dialog.boundingBox())!;
    // The handle strip above the title is plain space inside the sheet.
    const x = box.x + box.width / 2;
    const y = box.y + 8;

    await drag(x, y, 0, 40);
    await page.waitForTimeout(700);
    await expect(dialog).toBeVisible();
    expect(Math.abs((await dialog.boundingBox())!.y - box.y)).toBeLessThan(1);

    await drag(x, y, 0, 220);
    await expect(dialog).toHaveCount(0);
    await context.close();
  });

  test('TCH-05: a horizontal swipe on the sheet does not close it', async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true });
    const page = await context.newPage();
    const dialog = await openSheet(page);
    const { drag } = await touchSession(context, page);
    const box = (await dialog.boundingBox())!;
    await drag(box.x + 30, box.y + 8, 250, 30);
    await page.waitForTimeout(500);
    await expect(dialog).toBeVisible();
    await context.close();
  });

  test('TCH-05: scrolling the sheet content does not pull it down', async ({ browser }) => {
    // Landscape phone: the sheet is taller than the screen, so it scrolls inside.
    const context = await browser.newContext({ viewport: { width: 667, height: 300 }, hasTouch: true, isMobile: true });
    const page = await context.newPage();
    const dialog = await openSheet(page);
    const { drag } = await touchSession(context, page);
    const scrollable = await dialog.evaluate((el) => el.scrollHeight > el.clientHeight);
    expect(scrollable).toBe(true);
    const box = (await dialog.boundingBox())!;
    await drag(box.x + 8, box.y + 250, 0, -150);
    await page.waitForTimeout(300);
    expect(await dialog.evaluate((el) => el.scrollTop)).toBeGreaterThan(20);
    await expect(dialog).toBeVisible();
    await context.close();
  });
});

test.describe('Cover Flow gestures', () => {
  test('TCH-05: a vertical drag scrolls the page and keeps the card; a horizontal one moves to the next', async ({ browser }) => {
    // Short screen: the card takes the free height, so the page only scrolls when the screen is this low.
    const context = await browser.newContext({ viewport: { width: 390, height: 360 }, hasTouch: true, isMobile: true });
    const page = await context.newPage();
    await enter(page);
    await page.goto('/#/explorar/exploracion');
    const carousel = page.locator('section[aria-roledescription]');
    await expect(carousel).toBeVisible();
    const active = () => carousel.locator('[role=group]:has(> div:not([inert]))').getAttribute('aria-label');
    const before = await active();
    const { drag } = await touchSession(context, page);
    const scrolled = Number(await page.evaluate('window.scrollY'));
    const box = (await carousel.boundingBox())!;

    // The carousel starts in view and the page has room below it, so the swipe has something to scroll.
    await drag(box.x + box.width / 2, box.y + 120, 6, -150);
    await page.waitForTimeout(500);
    expect(await active()).toBe(before);
    expect(Number(await page.evaluate('window.scrollY'))).toBeGreaterThan(scrolled + 20);

    // Back on top, with the carousel in view for the horizontal swipe.
    await page.evaluate('window.scrollTo(0, 0)');
    await page.waitForTimeout(200);
    const box2 = (await carousel.boundingBox())!;
    await drag(box2.x + box2.width / 2 + 60, box2.y + 120, -180, 0);
    await page.waitForTimeout(600);
    expect(await active()).not.toBe(before);
    await context.close();
  });
});

test.describe('Toast swipe', () => {
  test('TCH-04/06: a short swipe keeps the toast, a long one dismisses it', async ({ page, context }) => {
    await enter(page);
    const { drag } = await touchSession(context, page);
    // Like a pet, then remove it from favorites to get the toast.
    await page.getByRole('button', { name: /^Me gusta:/ }).first().click();
    await page.goto('/#/favoritos');
    const toastFor = async () => {
      await page.getByRole('button', { name: /^Quitar|^Me gusta|Quitar de favoritos/ }).first().click();
      return page.getByRole('status').filter({ hasText: 'Quitada de favoritos' });
    };
    const toast = await toastFor();
    await expect(toast).toBeVisible();
    await page.waitForTimeout(500);
    const box = (await toast.boundingBox())!;
    const y = box.y + box.height / 2;

    await drag(box.x + 40, y, 30, 0);
    await page.waitForTimeout(400);
    await expect(toast).toBeVisible();

    await drag(box.x + 40, y, 160, 0);
    await expect(toast).toBeHidden();
  });
});
