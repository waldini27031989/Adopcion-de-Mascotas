import { expect, test, type Page } from '@playwright/test';

// Fixed size matrix (docs/07 §6.6): TCH-01 no horizontal overflow, TCH-02 touch targets of 44 px.
const SIZES = [
  { name: '360x640', width: 360, height: 640 },
  { name: '390x844', width: 390, height: 844 },
  { name: '430x932', width: 430, height: 932 },
  { name: '768x1024', width: 768, height: 1024 },
  { name: '1024x768', width: 1024, height: 768 },
  { name: '667x375', width: 667, height: 375 },
  { name: '1440x900', width: 1440, height: 900 },
] as const;

const ROUTES = ['/', '/explorar/catalogo', '/explorar/exploracion', '/explorar/mapa', '/mis-solicitudes', '/favoritos', '/mis-mascotas', '/publicar'];

async function overflow(page: Page) {
  return page.evaluate(`document.documentElement.scrollWidth - document.documentElement.clientWidth`) as Promise<number>;
}

/** Visible interactive controls smaller than 44 px, ignoring hidden inputs, the skip link and the map's legal attribution. */
async function smallTargets(page: Page) {
  return page.evaluate(`(() => {
    const out = [];
    const nodes = document.querySelectorAll('a, button, [role=button], select, input:not([type=radio]):not([type=checkbox]):not([type=file]), textarea, summary');
    for (const el of nodes) {
      if (el.closest('.leaflet-control-attribution, [inert], [aria-hidden=true]')) continue;
      if (el.classList.contains('sr-only') || el.textContent.trim() === 'Saltar al contenido') continue;
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      const style = getComputedStyle(el);
      if (style.visibility === 'hidden') continue;
      if (r.bottom < 0 || r.top > document.documentElement.scrollHeight) continue;
      if (r.width < 43.5 || r.height < 43.5) out.push((el.getAttribute('aria-label') || el.textContent.trim()).slice(0, 40) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height));
    }
    return out;
  })()`) as Promise<string[]>;
}

for (const size of SIZES) {
  test.describe(`Matrix ${size.name}`, () => {
    test.use({ viewport: { width: size.width, height: size.height }, hasTouch: size.width < 1024, isMobile: size.width < 1024 });

    test(`TCH-01/02: no horizontal overflow and 44 px targets on every screen`, async ({ page }) => {
      await page.goto('/#/acceso');
      await expect(page.getByRole('heading', { name: 'Entra como…' })).toBeVisible();
      expect(await overflow(page), 'overflow on /acceso').toBeLessThanOrEqual(0);
      if (size.width < 1024) expect(await smallTargets(page), 'small targets on /acceso').toEqual([]);
      await page.getByRole('button', { name: /Pablo Soliz/ }).click();
      await expect(page.getByRole('heading', { name: 'Explorar' })).toBeVisible();
      for (const route of ROUTES) {
        await page.goto(`/#${route}`);
        await page.waitForTimeout(700);
        expect(await overflow(page), `overflow on ${route}`).toBeLessThanOrEqual(0);
        if (size.width < 1024) expect(await smallTargets(page), `small targets on ${route}`).toEqual([]);
      }
    });
  });
}
