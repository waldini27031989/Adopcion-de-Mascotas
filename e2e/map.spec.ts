import { expect, test, type Page } from '@playwright/test';

// A 1x1 transparent PNG, so the base map "loads" without the network.
const PIXEL = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');

async function enterAs(page: Page, name: string) {
  await page.goto('/#/acceso');
  await expect(page.getByRole('heading', { name: 'Entra como…' })).toBeVisible();
  await page.getByRole('button', { name: new RegExp(name) }).click();
  await expect(page.getByRole('heading', { name: 'Explorar' })).toBeVisible();
}

test('CA-012: one marker per zone with the pet count; a shared zone lists each pet', async ({ page }) => {
  await page.route('**/tile.openstreetmap.org/**', (route) => route.fulfill({ contentType: 'image/png', body: PIXEL }));
  await enterAs(page, 'Marta Rojas');
  await page.goto('/#/explorar/mapa');

  await expect(page.getByText('Ubicación aproximada de la zona. Nunca mostramos la dirección exacta.')).toBeVisible();
  const zoneButton = page.getByRole('button', { name: 'Queru Queru: 2 mascotas' });
  await zoneButton.hover();
  await expect(page.getByRole('tooltip')).toContainText('Perro · Cachorro · Pequeño');
  await expect(page.getByRole('tooltip')).toContainText('Perro · Joven · Mediano');

  const shared = page.locator('.leaflet-marker-icon[title="Queru Queru: 2 mascotas"]');
  await expect(shared).toBeVisible();
  await expect(shared).toHaveText('2');
  await shared.hover();
  await expect(page.locator('.leaflet-tooltip.map-zone-tooltip')).toHaveText('2 perros');
  await shared.click();

  const dialog = page.getByRole('dialog', { name: 'Mascotas en Queru Queru' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('img')).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Quiero adoptar' })).toHaveCount(0);

  // Shared zone allows switching to the next pet inside the modal before opening its profile.
  await dialog.getByRole('button', { name: 'Mascota siguiente' }).click();
  await expect(dialog.getByText('2 de 2')).toBeVisible();
  await dialog.getByRole('button', { name: 'Ver perfil completo' }).click();
  await expect(page).toHaveURL(/#\/mascotas\/pet-/);
});

test('CA-012 and RF-011: a marker disappears live when its pet is made unavailable in another tab', async ({ browser }) => {
  const context = await browser.newContext();
  await context.route('**/tile.openstreetmap.org/**', (route) => route.fulfill({ contentType: 'image/png', body: PIXEL }));
  const viewer = await context.newPage();
  const owner = await context.newPage();
  await enterAs(viewer, 'Marta Rojas');
  await viewer.goto('/#/explorar/mapa');
  await expect(viewer.locator('.leaflet-marker-icon[title="Sarco: 1 mascota"]')).toBeVisible();

  await enterAs(owner, 'Luis Vargas');
  await owner.goto('/#/mis-mascotas');
  await owner.getByRole('switch', { name: /^Disponible: Rocky/ }).click({ force: true });
  // Rocky has pending requests in the demo data, so the owner confirms closing them.
  await owner.getByRole('button', { name: 'Sí, marcar no disponible' }).click();
  await expect(owner.getByRole('switch', { name: /^No disponible: Rocky/ })).toBeVisible();

  await expect(viewer.locator('.leaflet-marker-icon[title^="Sarco:"]')).toHaveCount(0); // no reload
  await context.close();
});

test('CA-020 and RNF-011: with the base map blocked there is a clear notice and the other views still work', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.route('**/tile.openstreetmap.org/**', (route) => route.abort());
  await enterAs(page, 'Marta Rojas');
  await page.goto('/#/explorar/mapa');

  await expect(page.getByRole('alert')).toContainText('No pudimos cargar el mapa');
  await page.getByRole('button', { name: 'Ir al catálogo' }).click();
  await expect(page.getByRole('article').first()).toBeVisible();
  await page.getByRole('link', { name: 'Exploración' }).click();
  await expect(page.getByRole('button', { name: 'Quiero adoptar' })).toBeVisible();
  expect(errors).toEqual([]);
});
