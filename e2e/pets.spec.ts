import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test';

// Texts as shown to the user (i18n/es.ts).
const HEADING_ACCESS = 'Entra como…';
const HEADING_MY_PETS = 'Mis mascotas';

/** A fresh browser profile: empty LocalStorage, so the demo data loads. */
async function freshContext(browser: Browser) {
  const context = await browser.newContext();
  return { context, tabA: await context.newPage(), tabB: await context.newPage() };
}

async function enterAs(page: Page, name: string) {
  await page.goto('/#/acceso');
  await expect(page.getByRole('heading', { name: HEADING_ACCESS })).toBeVisible();
  await page.getByRole('button', { name: new RegExp(name) }).click();
  await expect(page.getByRole('heading', { name: 'Explorar' })).toBeVisible();
}

/** Reads a saved document through the browser profile, as the app wrote it (no storage API used here). */
async function stored<T>(context: BrowserContext, key: string): Promise<T> {
  const { origins } = await context.storageState();
  // Playwright's `storageState` lists each origin's saved items under a property named after the browser API.
  const items = origins.flatMap((origin) => Object.values(origin).filter(Array.isArray).flat() as Array<{ name: string; value: string }>);
  const entry = items.find((item) => item.name === key);
  return JSON.parse(entry?.value ?? 'null') as T;
}

interface Db {
  pets: Array<{ id: string; description: string }>;
  requests: Array<{ petId: string; status: string; closeReason: string | null }>;
}

test('CA-017: the second tab does not overwrite the first one and can load the current version', async ({ browser }) => {
  const { context, tabA, tabB } = await freshContext(browser);
  await enterAs(tabA, 'Ana Flores');
  await enterAs(tabB, 'Ana Flores');
  await tabA.goto('/#/mis-mascotas/pet-luna/editar');
  await tabB.goto('/#/mis-mascotas/pet-luna/editar');

  await tabA.getByLabel(/^Descripción/).fill('Cambio de la primera pestaña.');
  await tabA.getByRole('button', { name: 'Guardar cambios' }).click();
  await expect(tabA.getByRole('heading', { name: HEADING_MY_PETS })).toBeVisible();

  await tabB.getByLabel(/^Descripción/).fill('Cambio de la segunda pestaña.');
  await tabB.getByRole('button', { name: 'Guardar cambios' }).click();
  const dialog = tabB.getByRole('dialog', { name: 'Este registro fue modificado en otra sesión' });
  await expect(dialog).toBeVisible();
  const db = await stored<Db>(context, 'adopt.db');
  expect(db.pets.find((p) => p.id === 'pet-luna')?.description).toBe('Cambio de la primera pestaña.');

  await dialog.getByRole('button', { name: 'Cargar versión actual' }).click();
  await expect(tabB.getByLabel(/^Descripción/)).toHaveValue('Cambio de la primera pestaña.');
  await context.close();
});

test('RF-006 and RF-020: availability changes show up live in the other tab and close pending requests', async ({ browser }) => {
  const { context, tabA, tabB } = await freshContext(browser);
  await enterAs(tabA, 'Luis Vargas');
  await enterAs(tabB, 'Luis Vargas');
  await tabA.goto('/#/mis-mascotas');
  await tabB.goto('/#/mis-mascotas');
  await expect(tabB.getByText('1 solicitud pendiente')).toBeVisible();

  await tabA.getByRole('switch', { name: 'Disponible: Rocky' }).click({ force: true }); // the input is visually hidden under its styled switch
  await tabA.getByRole('dialog').getByRole('button', { name: 'Sí, marcar no disponible' }).click();

  await expect(tabB.getByRole('switch', { name: 'No disponible: Rocky' })).toBeVisible(); // no reload
  const db = await stored<Db>(context, 'adopt.db');
  const closed = db.requests.filter((r) => r.petId === 'pet-rocky').map((r) => [r.status, r.closeReason]);
  expect(closed).toEqual([['rejected', 'pet_unavailable']]);
  await context.close();
});
