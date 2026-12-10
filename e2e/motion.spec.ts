import { expect, test, type Page } from '@playwright/test';

// Captures go to the (git-ignored) Playwright output folder, never to a machine-specific path.
const SHOTS = 'test-results/motion-shots';

async function enterExploration(page: Page) {
  await page.goto('/#/acceso');
  await page.getByRole('button', { name: /Marta Rojas/ }).click();
  await expect(page.getByRole('heading', { name: 'Explorar' })).toBeVisible();
  await page.goto('/#/explorar/exploracion');
  await expect(page.getByRole('region', { name: 'Exploración de mascotas' })).toBeVisible();
}

const activeLabel = (page: Page) =>
  page.locator('[aria-roledescription="mascota"]:has(div:not([inert]) article)').first().getAttribute('aria-label');

test.describe('Cover Flow motion', () => {
  test('cards follow the pointer while dragging and settle on the next pet', async ({ page }) => {
    await enterExploration(page);
    const region = page.getByRole('region', { name: 'Exploración de mascotas' });
    const box = (await region.boundingBox())!;
    const y = box.y + box.height / 2;
    const cx = box.x + box.width / 2;
    const before = await activeLabel(page);
    const next = page.locator('[aria-roledescription="mascota"]').nth(1);
    const opacityOf = () => next.evaluate((el) => Number(el.ownerDocument.defaultView!.getComputedStyle(el).opacity));
    const xOf = async () => (await next.boundingBox())!.x;

    const restOpacity = await opacityOf();
    const restX = await xOf();
    await page.mouse.move(cx, y);
    await page.mouse.down();
    await page.mouse.move(cx - 40, y, { steps: 4 });
    await page.mouse.move(cx - 90, y, { steps: 4 });
    await page.evaluate('new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))');
    // Mid-drag: the neighbor has moved toward the center and brightened, but has not snapped.
    const midOpacity = await opacityOf();
    const midX = await xOf();
    expect(midOpacity).toBeGreaterThan(restOpacity);
    expect(midOpacity).toBeLessThan(1);
    expect(midX).toBeLessThan(restX);
    await page.screenshot({ path: `${SHOTS}/coverflow-mid-drag.png` });

    await page.mouse.move(cx - 160, y, { steps: 4 });
    await page.mouse.up();
    await expect.poll(async () => activeLabel(page)).not.toBe(before);
    // After the spring ends, nothing is left half-way and no card is duplicated.
    await expect.poll(opacityOf).toBe(1);
    await page.waitForTimeout(700);
    const labels = await page.locator('[aria-roledescription="mascota"]').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')));
    expect(new Set(labels).size).toBe(labels.length);
    expect(labels.length).toBeLessThanOrEqual(5);
    await page.screenshot({ path: `${SHOTS}/coverflow-settled.png` });
  });

  test('a short drag returns to the same pet', async ({ page }) => {
    await enterExploration(page);
    const region = page.getByRole('region', { name: 'Exploración de mascotas' });
    const box = (await region.boundingBox())!;
    const y = box.y + box.height / 2;
    const cx = box.x + box.width / 2;
    const before = await activeLabel(page);
    await page.mouse.move(cx, y);
    await page.mouse.down();
    await page.mouse.move(cx - 30, y, { steps: 6 });
    await page.waitForTimeout(250); // hold still so there is no flick velocity
    await page.mouse.up();
    await page.waitForTimeout(700);
    expect(await activeLabel(page)).toBe(before);
  });

  test('with reduced motion the carousel is flat and still moves with the keyboard', async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await context.newPage();
    await enterExploration(page);
    const region = page.getByRole('region', { name: 'Exploración de mascotas' });
    const next = page.locator('[aria-roledescription="mascota"]').nth(1);
    expect(await next.evaluate((el) => el.ownerDocument.defaultView!.getComputedStyle(el).transform)).not.toContain('matrix3d');
    const before = await activeLabel(page);
    await region.focus();
    await page.keyboard.press('ArrowRight');
    await expect.poll(async () => activeLabel(page)).not.toBe(before);
    await context.close();
  });
});

test.describe('Catalog to profile transition', () => {
  test('the card photo and name continue into the profile without duplicates', async ({ page }) => {
    await page.goto('/#/acceso');
    await page.getByRole('button', { name: /Marta Rojas/ }).click();
    await expect(page.getByRole('heading', { name: 'Explorar' })).toBeVisible();
    await page.goto('/#/explorar/catalogo'); // login lands on exploration by default
    await expect(page.locator('ul > li article').first()).toBeVisible();
    const card = page.locator('ul > li article').first();
    const name = (await card.locator('button .font-display').first().textContent())!.trim();

    // Count transition groups while the change runs.
    await page.evaluate(`window.__groups = []; const t = document.startViewTransition.bind(document);
      document.startViewTransition = (cb) => { const vt = t(cb); vt.ready.then(() => {
        window.__groups = document.getAnimations().map((a) => a.effect && a.effect.pseudoElement).filter(Boolean);
        window.__shot = true; }); return vt; };`);
    await card.locator('button').first().click();
    await page.waitForTimeout(140);
    await page.screenshot({ path: `${SHOTS}/profile-mid-transition.png` });
    await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
    const groups = (await page.evaluate('window.__groups')) as string[];
    expect(groups.some((g) => g.includes('pet-photo'))).toBe(true);
    expect(groups.some((g) => g.includes('pet-title'))).toBe(true);
    await page.waitForTimeout(600);
    // Settled: one profile, one title, no leftover names on the page.
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    expect(await page.evaluate("document.getElementById('contenido').style.viewTransitionName")).toBe('');
    await page.screenshot({ path: `${SHOTS}/profile-settled.png` });
    await page.goBack();
    await expect(page.getByRole('heading', { name: 'Explorar' })).toBeVisible();
  });

  test('reduced motion navigates without a transition', async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto('/#/acceso');
    await page.getByRole('button', { name: /Marta Rojas/ }).click();
    await expect(page.getByRole('heading', { name: 'Explorar' })).toBeVisible();
    await page.evaluate('window.__vt = 0; const t = document.startViewTransition.bind(document); document.startViewTransition = (cb) => { window.__vt++; return t(cb); };');
    await page.getByRole('link', { name: 'Favoritos' }).click();
    await expect(page.getByRole('heading', { name: 'Favoritos' })).toBeVisible();
    expect(await page.evaluate('window.__vt')).toBe(0);
    await context.close();
  });
});

test.describe('Dialogs', () => {
  async function openRequestDialog(page: Page) {
    await page.goto('/#/acceso');
    await page.getByRole('button', { name: /Marta Rojas/ }).click();
    await expect(page.getByRole('heading', { name: 'Explorar' })).toBeVisible();
    await page.goto('/#/explorar/catalogo'); // login lands on exploration by default
    await page.locator('ul > li article button').first().click();
    await page.getByRole('button', { name: 'Quiero adoptar' }).click();
    return page.getByRole('dialog');
  }

  test('desktop: enters and leaves with animation, focus returns to the opener', async ({ page }) => {
    const dialog = await openRequestDialog(page);
    await expect(dialog).toBeVisible();
    await page.waitForTimeout(450);
    await page.screenshot({ path: `${SHOTS}/dialog-open.png` });
    await page.keyboard.press('Escape');
    // During the exit the panel is still there but fading, and the page is not clickable through it.
    await page.waitForTimeout(80);
    const mid = await dialog.evaluate((el) => Number(el.ownerDocument.defaultView!.getComputedStyle(el).opacity));
    expect(mid).toBeLessThan(1);
    await expect(dialog).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Quiero adoptar' })).toBeFocused();
  });

  test('mobile: pulling the sheet down by its header closes it; a short pull springs back', async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true });
    const page = await context.newPage();
    const dialog = await openRequestDialog(page);
    await expect(dialog).toBeVisible();
    await page.waitForTimeout(450);
    const header = dialog.locator('h2');
    const box = (await header.boundingBox())!;
    const x = box.x + 20;
    const y = box.y + 5;
    const client = await context.newCDPSession(page);
    const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', ty: number) =>
      client.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y: ty }] });

    const rest = (await dialog.boundingBox())!.y;
    // A slow, short pull follows the finger and springs back on release.
    await touch('touchStart', y);
    for (let i = 1; i <= 4; i++) {
      await touch('touchMove', y + i * 10);
      await page.waitForTimeout(40);
    }
    await page.waitForTimeout(250);
    expect((await dialog.boundingBox())!.y).toBeGreaterThan(rest + 20);
    await touch('touchEnd', y + 40);
    await page.waitForTimeout(900);
    await expect(dialog).toBeVisible();
    expect(Math.abs((await dialog.boundingBox())!.y - rest)).toBeLessThan(1);

    // A long pull closes it.
    await touch('touchStart', y);
    for (let i = 1; i <= 8; i++) {
      await touch('touchMove', y + i * 25);
      await page.waitForTimeout(40);
    }
    await page.screenshot({ path: `${SHOTS}/sheet-pulled.png` });
    await touch('touchEnd', y + 200);
    await expect(dialog).toHaveCount(0);
    await context.close();
  });

  test('reduced motion: the dialog leaves at once', async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await context.newPage();
    const dialog = await openRequestDialog(page);
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0, { timeout: 150 });
    await context.close();
  });
});
