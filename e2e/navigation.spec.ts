import { expect, test, type Page } from '@playwright/test';

// Advanced navigation (VD-22). Each group of the plan adds its own cases here.

async function enterCatalog(page: Page) {
  await page.goto('/#/acceso');
  await page.getByRole('button', { name: /Marta Rojas/ }).click();
  await expect(page.getByRole('heading', { name: 'Explorar' })).toBeVisible();
  await page.goto('/#/explorar/catalogo'); // login lands on the last view, exploration by default
  await expect(page.locator('ul > li article').first()).toBeVisible();
}

/** Counts the view transitions the app starts and remembers the direction each one had. */
async function spyOnTransitions(page: Page) {
  await page.evaluate(`window.__vt = []; const t = document.startViewTransition.bind(document);
    document.startViewTransition = (cb) => { window.__vt.push(document.documentElement.dataset.nav); return t(cb); };`);
}

const transitions = (page: Page) => page.evaluate('window.__vt') as Promise<string[]>;

test.describe('Back and forward (NAV-01, NAV-04)', () => {
  test.use({ viewport: { width: 390, height: 700 } });

  test('back and forward are animated and back returns to the same scroll without re-entering the cards', async ({ page }) => {
    await enterCatalog(page);
    await page.waitForTimeout(800); // let the first entrance finish
    await page.evaluate('window.scrollTo(0, 500)');
    await page.waitForTimeout(100);
    const before = (await page.evaluate('window.scrollY')) as number;
    expect(before).toBeGreaterThan(200);
    await spyOnTransitions(page);

    const card = page.locator('ul > li article button').nth(6);
    await card.scrollIntoViewIfNeeded();
    const scrolled = (await page.evaluate('window.scrollY')) as number;
    await card.click();
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.waitForTimeout(500);
    expect(await page.evaluate('window.scrollY')).toBe(0);

    await page.goBack();
    await expect(page.getByRole('heading', { name: 'Explorar' })).toBeVisible();
    await page.waitForTimeout(500);
    expect(Math.abs(((await page.evaluate('window.scrollY')) as number) - scrolled)).toBeLessThan(2);
    // The cards are not entering again.
    expect(await page.evaluate("document.getAnimations().filter((a) => a.animationName === 'rise-in').length")).toBe(0);

    await page.goForward();
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.waitForTimeout(500);
    expect(await transitions(page)).toEqual(['forward', 'back', 'forward']);
  });

  test('rapid back presses do not leave the page in a half state', async ({ page }) => {
    await enterCatalog(page);
    // On a phone Favoritos lives in «Yo», so the first stop is a bottom-bar tab.
    await page.getByRole('link', { name: 'Mascotas', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Mis mascotas' })).toBeVisible();
    await page.getByRole('link', { name: /Solicitudes/ }).click();
    await page.goBack();
    await page.goBack();
    await expect(page.getByRole('heading', { name: 'Explorar' })).toBeVisible();
    await page.waitForTimeout(600);
    expect(await page.evaluate("document.getElementById('contenido').style.viewTransitionName")).toBe('');
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  });
});

test.describe('Without view transitions (NAV-08)', () => {
  test('navigation, back and scroll still work when the API does not exist', async ({ page }) => {
    await page.addInitScript('delete Document.prototype.startViewTransition;');
    await enterCatalog(page);
    await page.getByRole('link', { name: 'Favoritos' }).click();
    await expect(page.getByRole('heading', { name: 'Favoritos' })).toBeVisible();
    await page.goBack();
    await expect(page.getByRole('heading', { name: 'Explorar' })).toBeVisible();
  });
});

/** Remembers which shared-element groups every view transition animated. */
async function spyOnGroups(page: Page) {
  await page.evaluate(`window.__groups = []; const t = document.startViewTransition.bind(document);
    document.startViewTransition = (cb) => { const vt = t(cb); vt.ready.then(() => {
      window.__groups.push(document.getAnimations().map((a) => a.effect && a.effect.pseudoElement).filter(Boolean));
    }, () => {}); return vt; };`);
}

const groupsOf = (page: Page) => page.evaluate('window.__groups') as Promise<string[][]>;
const namedCount = (page: Page) =>
  page.evaluate(`[...document.querySelectorAll('*')].filter((e) => e.style.viewTransitionName === 'pet-photo').length`);

test.describe('Shared elements both ways (NAV-02, NAV-03)', () => {
  test('the photo travels back to its own card', async ({ page }) => {
    await enterCatalog(page);
    await page.waitForTimeout(800);
    await spyOnGroups(page);
    const card = page.locator('ul > li article').nth(2);
    const id = await card.getAttribute('data-pet-id');
    await card.locator('button').first().click();
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.waitForTimeout(600);
    await page.goBack();
    await expect(page.getByRole('heading', { name: 'Explorar' })).toBeVisible();
    await page.waitForTimeout(600);
    const [forward, back] = await groupsOf(page);
    expect(forward?.some((g) => g.includes('pet-photo'))).toBe(true);
    expect(back?.some((g) => g.includes('pet-photo'))).toBe(true);
    expect(back?.some((g) => g.includes('pet-title'))).toBe(true);
    // Settled: no card keeps a name, and the card of that pet is still there.
    await expect.poll(() => namedCount(page)).toBe(0);
    await expect(page.locator(`article[data-pet-id="${id}"]`)).toBeVisible();
  });

  test('forward into the profile again carries the photo too', async ({ page }) => {
    await enterCatalog(page);
    await page.waitForTimeout(800);
    await page.locator('ul > li article button').first().click();
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.waitForTimeout(600);
    await page.goBack();
    await expect(page.getByRole('heading', { name: 'Explorar' })).toBeVisible();
    await page.waitForTimeout(600);
    await spyOnGroups(page);
    await page.goForward();
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.waitForTimeout(600);
    const [forward] = await groupsOf(page);
    expect(forward?.some((g) => g.includes('pet-photo'))).toBe(true);
  });

  test('two cards opened one right after the other never leave repeated names', async ({ page }) => {
    await enterCatalog(page);
    await page.waitForTimeout(800);
    await page.evaluate(`const b = document.querySelectorAll('ul > li article button'); b[0].click(); b[1].click();`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    await page.waitForTimeout(700);
    await expect.poll(() => namedCount(page)).toBe(1); // only the profile's own photo
    await page.goBack();
    await expect(page.getByRole('heading', { name: 'Explorar' })).toBeVisible();
  });

  test('coming back when the card is gone is a plain fade without errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await enterCatalog(page);
    await page.waitForTimeout(800);
    await page.locator('ul > li article button').first().click();
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.waitForTimeout(600);
    // Go to another screen where that card does not exist, then back to the profile and out again.
    await page.getByRole('link', { name: 'Favoritos' }).click();
    await expect(page.getByRole('heading', { name: 'Favoritos' })).toBeVisible();
    await page.waitForTimeout(500);
    await page.goBack();
    await page.waitForTimeout(500);
    await page.goBack();
    await expect(page.getByRole('heading', { name: 'Explorar' })).toBeVisible();
    await page.waitForTimeout(500);
    expect(errors).toEqual([]);
    await expect.poll(() => namedCount(page)).toBe(0);
  });
});

test.describe('Views of Explore move sideways inside a still frame (NAV-05)', () => {
  /** What was named `page` and which direction each view transition had, captured when it starts. */
  async function spyOnRoot(page: Page) {
    await page.evaluate(`window.__roots = []; const t = document.startViewTransition.bind(document);
      document.startViewTransition = (cb) => { window.__roots.push([document.documentElement.dataset.nav,
        [...document.querySelectorAll('*')].find((e) => e.style.viewTransitionName === 'page')?.id]); return t(cb); };`);
  }
  const roots = (page: Page) => page.evaluate('window.__roots') as Promise<Array<[string, string]>>;

  test('switching view, by click and by back, only moves the view area', async ({ page }) => {
    await enterCatalog(page);
    await page.waitForTimeout(800);
    await spyOnRoot(page);
    const switcher = page.getByRole('navigation', { name: /vista/i });
    await switcher.getByRole('link', { name: 'Exploración' }).click();
    await expect(page.getByRole('region', { name: 'Exploración de mascotas' })).toBeVisible();
    await page.waitForTimeout(600);
    await switcher.getByRole('link', { name: 'Catálogo' }).click();
    await expect(page.locator('ul > li article').first()).toBeVisible();
    await page.waitForTimeout(600);
    await page.goBack(); // back to Exploración
    await expect(page.getByRole('region', { name: 'Exploración de mascotas' })).toBeVisible();
    await page.waitForTimeout(600);
    expect(await roots(page)).toEqual([
      ['lateral-next', 'vista'],
      ['lateral-prev', 'vista'],
      ['lateral-next', 'vista'],
    ]);
    await expect(page.getByRole('heading', { name: 'Explorar' })).toBeVisible();
    expect(await page.evaluate("document.getElementById('vista').style.viewTransitionName")).toBe('');
  });

  test('the filter bar does not move or fade while the view changes', async ({ page }) => {
    await enterCatalog(page);
    await page.waitForTimeout(800);
    const heading = page.getByRole('heading', { name: 'Explorar' });
    const before = await heading.boundingBox();
    await page.getByRole('navigation', { name: /vista/i }).getByRole('link', { name: 'Mapa' }).click();
    await page.waitForTimeout(120); // mid-transition
    const during = await heading.boundingBox();
    expect(during).toEqual(before);
    expect(await heading.evaluate((el) => el.ownerDocument.defaultView!.getComputedStyle(el).opacity)).toBe('1');
  });
});

test.describe('Sliding indicators (NAV-06, NAV-07)', () => {
  /** Left edge of the indicator's clip and of the selected option, relative to the container. */
  async function edges(page: Page, container: string) {
    return page.evaluate(`(() => {
      const box = document.querySelector(${JSON.stringify(container)});
      const indicator = box.querySelector(':scope > [aria-hidden="true"]');
      const selected = box.querySelector('[aria-current="page"], [aria-selected="true"], [aria-pressed="true"]');
      const clip = getComputedStyle(indicator).clipPath;
      const left = Number((/inset\\([^ ]+ [^ ]+ [^ ]+ ([\\d.]+)px/.exec(clip) || [])[1] ?? NaN);
      return { clipLeft: left, selectedLeft: selected.offsetLeft, sliding: box.dataset.sliding };
    })()`) as Promise<{ clipLeft: number; selectedLeft: number; sliding?: string }>;
  }

  test('the bar indicator glides to the opened section and ends on it', async ({ page }) => {
    await enterCatalog(page);
    await page.waitForTimeout(800);
    const start = await edges(page, 'header nav');
    expect(start.sliding).toBe('on');
    expect(start.clipLeft).toBeCloseTo(start.selectedLeft, 0);
    await page.getByRole('navigation', { name: 'Navegación principal' }).getByRole('link', { name: 'Publicar mascota' }).click();
    // Sample the indicator while it travels.
    const seen: number[] = [];
    for (let i = 0; i < 30; i++) {
      seen.push((await edges(page, 'header nav')).clipLeft);
      await page.waitForTimeout(25);
    }
    await page.waitForTimeout(300);
    const end = await edges(page, 'header nav');
    expect(end.clipLeft).toBeCloseTo(end.selectedLeft, 0);
    expect(end.selectedLeft).toBeGreaterThan(start.selectedLeft);
    // At some moment it was strictly between where it was and where it ended.
    expect(seen.some((x) => x > start.clipLeft + 2 && x < end.clipLeft - 2)).toBe(true);
    await page.screenshot({ path: 'test-results/motion-shots/nav-indicator-settled.png' });
  });

  test('the view switcher indicator follows the view, also on back', async ({ page }) => {
    await enterCatalog(page);
    await page.waitForTimeout(800);
    const switcher = page.getByRole('navigation', { name: /vista/i });
    await switcher.getByRole('link', { name: 'Mapa' }).click();
    await page.waitForTimeout(800);
    const onMap = await edges(page, 'nav[aria-label="Vista"] ul');
    expect(onMap.clipLeft).toBeCloseTo(onMap.selectedLeft, 0);
    await page.goBack();
    await expect(page.locator('ul > li article').first()).toBeVisible();
    await page.waitForTimeout(800);
    const onCatalog = await edges(page, 'nav[aria-label="Vista"] ul');
    expect(onCatalog.clipLeft).toBeCloseTo(onCatalog.selectedLeft, 0);
    expect(onCatalog.clipLeft).toBeLessThan(onMap.clipLeft);
  });

  test('state tabs of «Mis solicitudes» slide too', async ({ page }) => {
    await enterCatalog(page);
    await page.getByRole('link', { name: /Solicitudes/ }).click();
    await expect(page.getByRole('heading', { name: 'Mis solicitudes' })).toBeVisible();
    const group = page.getByRole('group').first();
    if ((await group.count()) === 0) test.skip(true, 'this user has no requests, so there are no filters');
    const buttons = group.getByRole('button');
    await buttons.nth(1).click();
    await page.waitForTimeout(700);
    const end = await edges(page, '[role="group"]');
    expect(end.clipLeft).toBeCloseTo(end.selectedLeft, 0);
  });

  test('with reduced motion the indicator jumps', async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await context.newPage();
    await enterCatalog(page);
    await page.getByRole('navigation', { name: 'Navegación principal' }).getByRole('link', { name: 'Favoritos' }).click();
    await expect(page.getByRole('heading', { name: 'Favoritos' })).toBeVisible();
    await page.waitForTimeout(60);
    const end = await edges(page, 'header nav');
    expect(end.clipLeft).toBeCloseTo(end.selectedLeft, 0);
    await context.close();
  });
});

test.describe('Dialog and the page behind (NAV-09)', () => {
  test('the page behind is locked while open and fully back after closing', async ({ page }) => {
    await enterCatalog(page);
    await page.locator('ul > li article button').first().click();
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: 'Quiero adoptar' }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    expect(await page.evaluate("document.getElementById('root').inert")).toBe(true);
    expect(await page.evaluate('document.documentElement.style.overflow')).toBe('hidden');
    // The wheel does not move the page behind.
    const before = await page.evaluate('window.scrollY');
    await page.mouse.move(10, 300);
    await page.mouse.wheel(0, 400);
    await page.waitForTimeout(150);
    expect(await page.evaluate('window.scrollY')).toBe(before);
    // Tab never leaves the dialog.
    for (let i = 0; i < 8; i++) {
      await page.keyboard.press('Tab');
      expect(await page.evaluate("document.activeElement.closest('[role=dialog]') !== null")).toBe(true);
    }
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    expect(await page.evaluate("document.getElementById('root').inert")).toBe(false);
    expect(await page.evaluate('document.documentElement.style.overflow')).toBe('');
    await expect(page.getByRole('button', { name: 'Quiero adoptar' })).toBeFocused();
    // Navigation works right after.
    await page.getByRole('link', { name: 'Favoritos' }).click();
    await expect(page.getByRole('heading', { name: 'Favoritos' })).toBeVisible();
  });

  test('leaving the page with a dialog open releases the lock', async ({ page }) => {
    await enterCatalog(page);
    await page.locator('ul > li article button').first().click();
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: 'Quiero adoptar' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.goBack();
    await expect(page.getByRole('heading', { name: 'Explorar' })).toBeVisible();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    expect(await page.evaluate("document.getElementById('root').inert")).toBe(false);
    expect(await page.evaluate('document.documentElement.style.overflow')).toBe('');
  });
});

test.describe('Narrow screens (RNF-021)', () => {
  for (const width of [360, 390]) {
    test(`the view switcher fits without horizontal scroll at ${width} px`, async ({ browser }) => {
      const context = await browser.newContext({ viewport: { width, height: 780 } });
      const page = await context.newPage();
      await enterCatalog(page);
      await page.waitForTimeout(500);
      const [right, scrollWidth] = (await page.evaluate(
        "[document.querySelector('nav[aria-label=Vista] ul').getBoundingClientRect().right, document.documentElement.scrollWidth]",
      )) as number[];
      expect(scrollWidth).toBeLessThanOrEqual(width);
      expect(right).toBeLessThanOrEqual(width - 16);
      await context.close();
    });
  }
});
