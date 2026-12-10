import { expect, test, type Browser, type Page } from '@playwright/test';

// Texts as shown to the user (i18n/es.ts).
const HEADING_ACCESS = 'Entra como…';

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

test('RF-014 and RF-020: a request sent in one tab shows up live as pending for the owner in the other', async ({ browser }) => {
  const { context, tabA, tabB } = await freshContext(browser);
  await enterAs(tabA, 'Ana Flores');
  await tabA.goto('/#/mis-mascotas');
  await expect(tabA.getByText('Sin solicitudes pendientes').first()).toBeVisible();

  await enterAs(tabB, 'Pablo Soliz');
  await tabB.goto('/#/mascotas/pet-luna');
  await tabB.getByRole('button', { name: 'Quiero adoptar' }).click();
  await tabB.getByRole('dialog').getByLabel(/^Mensaje/).fill('Tengo patio');
  await tabB.getByRole('button', { name: 'Enviar solicitud' }).click();

  await expect(tabB.getByText('Tu solicitud está pendiente. El responsable la revisará.')).toBeVisible();
  await expect(tabA.getByText('1 solicitud pendiente')).toBeVisible(); // no reload
  await context.close();
});

test('CA-005: confirming after the owner made the pet unavailable creates nothing and says so', async ({ browser }) => {
  const { context, tabA, tabB } = await freshContext(browser);
  await enterAs(tabA, 'Ana Flores');
  await tabA.goto('/#/mis-mascotas');
  await enterAs(tabB, 'Pablo Soliz');
  await tabB.goto('/#/mascotas/pet-luna');
  await tabB.getByRole('button', { name: 'Quiero adoptar' }).click(); // the confirmation is open

  await tabA.getByRole('switch', { name: 'Disponible: Luna' }).click({ force: true });
  await expect(tabA.getByRole('switch', { name: 'No disponible: Luna' })).toBeVisible();

  await tabB.getByRole('button', { name: 'Enviar solicitud' }).click();
  await expect(tabB.getByRole('alert')).toContainText('Esta mascota ya no está disponible.');
  await expect(tabB.getByRole('button', { name: 'Quiero adoptar' })).toHaveCount(0);
  await tabA.goto('/#/mis-mascotas');
  await expect(tabA.getByText('Sin solicitudes pendientes').first()).toBeVisible();
  await context.close();
});
