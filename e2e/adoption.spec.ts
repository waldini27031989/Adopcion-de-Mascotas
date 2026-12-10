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

async function requestAdoption(page: Page, petId: string) {
  await page.goto(`/#/mascotas/${petId}`);
  await page.getByRole('button', { name: 'Quiero adoptar' }).click();
  await page.getByRole('button', { name: 'Enviar solicitud' }).click();
  await expect(page.getByText('Tu solicitud está pendiente. El responsable la revisará.')).toBeVisible();
}

test('RF-015, RF-017, RF-018 and CA-002: the owner sees the new requests live, accepts one and the others are closed', async ({ browser }) => {
  const { context, tabA, tabB } = await freshContext(browser);
  const tabC = await context.newPage();
  await enterAs(tabA, 'Ana Flores');
  await tabA.goto('/#/mis-mascotas');
  await enterAs(tabB, 'Pablo Soliz');
  await enterAs(tabC, 'Marta Rojas');

  await requestAdoption(tabB, 'pet-luna');
  await requestAdoption(tabC, 'pet-luna');
  // The indicator rises in the owner's open tab without reloading (RF-015).
  await expect(tabA.getByRole('navigation').getByText('2 avisos nuevos')).toBeVisible();

  await tabA.getByRole('link', { name: 'Ver solicitudes de Luna' }).click();
  await expect(tabA.getByRole('tab', { name: 'Pendientes (2)' })).toBeVisible();
  await expect(tabA.getByRole('navigation').getByText(/avisos? nuevos?/)).toHaveCount(0); // seen on opening

  const marta = tabA.getByRole('listitem').filter({ hasText: 'Marta Rojas' });
  await marta.getByRole('button', { name: 'Dar en adopción' }).click();
  await tabA.getByRole('dialog').getByRole('button', { name: 'Dar en adopción' }).click();
  await tabA.getByRole('tab', { name: /^Resueltas/ }).click();
  await expect(tabA.getByText('Mascota ya dada en adopción')).toHaveCount(1);

  // The requester sees the new state live in the other tab.
  await expect(tabC.getByText('¡Tu solicitud fue aceptada! Ya puedes ver el contacto.')).toBeVisible();
  await expect(tabB.getByText(/^No disponible para ti/)).toBeVisible();
  await context.close();
});

test('CA-006: resolving a request another tab already resolved is refused and the state stays', async ({ browser }) => {
  const { context, tabA, tabB } = await freshContext(browser);
  const tabC = await context.newPage();
  await enterAs(tabC, 'Pablo Soliz');
  await requestAdoption(tabC, 'pet-luna');
  await enterAs(tabA, 'Ana Flores');
  await enterAs(tabB, 'Ana Flores');
  await tabA.goto('/#/mis-mascotas/pet-luna/solicitudes');
  await tabB.goto('/#/mis-mascotas/pet-luna/solicitudes');

  await tabB.getByRole('button', { name: 'Rechazar' }).click(); // confirmation open in tab 2
  await tabA.getByRole('button', { name: 'Dar en adopción' }).click();
  await tabA.getByRole('dialog').getByRole('button', { name: 'Dar en adopción' }).click();
  await expect(tabA.getByRole('tab', { name: 'Pendientes (0)' })).toBeVisible();

  await tabB.getByRole('dialog').getByRole('button', { name: 'Rechazar' }).click();
  await expect(tabB.getByText('Esta solicitud ya fue resuelta. Ya ves su estado actual.')).toBeVisible();
  await tabB.getByRole('tab', { name: 'Resueltas (1)' }).click();
  await expect(tabB.getByText('Aceptada')).toBeVisible();
  await context.close();
});

test('RF-019, CA-001 (steps 7-8) and CA-008: the requester sees the answer and the contact live in «Mis solicitudes»', async ({ browser }) => {
  const { context, tabA, tabB } = await freshContext(browser);
  await enterAs(tabA, 'Ana Flores');
  await enterAs(tabB, 'Pablo Soliz');
  await requestAdoption(tabB, 'pet-luna');

  await tabB.goto('/#/explorar/catalogo');
  await tabB.getByRole('link', { name: 'Solicitudes', exact: true }).click();
  const luna = tabB.getByRole('listitem').filter({ hasText: 'Luna' });
  await expect(luna.getByText('Esperando respuesta')).toBeVisible();
  await expect(tabB.locator('body')).not.toContainText('70000001'); // Ana's phone stays hidden while pending

  await tabA.goto('/#/mis-mascotas/pet-luna/solicitudes');
  await tabA.getByRole('button', { name: 'Dar en adopción' }).click();
  await tabA.getByRole('dialog').getByRole('button', { name: 'Dar en adopción' }).click();

  await expect(luna.getByText('Aceptada')).toBeVisible(); // no reload
  await expect(luna.getByText(/70000001/)).toBeVisible();
  await expect(luna.getByText('nuevo')).toBeVisible();
  await context.close();
});

test('D-30: the navigation shows resolved requests not seen yet and clears when «Mis solicitudes» opens', async ({ browser }) => {
  const { context, tabA, tabB } = await freshContext(browser);
  await enterAs(tabA, 'Ana Flores');
  await enterAs(tabB, 'Pablo Soliz');
  await requestAdoption(tabB, 'pet-luna');

  await tabA.goto('/#/mis-mascotas/pet-luna/solicitudes');
  await tabA.getByRole('button', { name: 'Rechazar' }).click();
  await tabA.getByRole('dialog').getByRole('button', { name: 'Rechazar' }).click();

  await expect(tabB.getByRole('navigation').getByText('1 aviso nuevo')).toBeVisible();
  await tabB.getByRole('link', { name: /^Solicitudes/ }).click();
  await expect(tabB.getByRole('navigation').getByText(/avisos? nuevos?/)).toHaveCount(0);
  await context.close();
});

test('CA-001: complete adoption with two sessions (publish, request, accept, answer and contact live)', async ({ browser }) => {
  const { context, tabA, tabB } = await freshContext(browser);
  await enterAs(tabA, 'Ana Flores');
  await enterAs(tabB, 'Pablo Soliz');
  await tabB.goto('/#/explorar/catalogo');
  await expect(tabB.getByText('Pipo')).toHaveCount(0);

  // 2. Ana publishes «Pipo»; it shows in her «Mis mascotas» and, live, in Pablo's catalog.
  await tabA.goto('/#/publicar');
  await tabA.locator('input[type="file"]').setInputFiles('e2e/fixtures/pipo.png');
  await tabA.getByLabel(/^Nombre \*/).first().fill('Pipo');
  await tabA.getByRole('radio', { name: 'Gato' }).check({ force: true });
  await tabA.getByRole('radio', { name: 'Joven' }).check({ force: true });
  await tabA.getByRole('radio', { name: 'Macho' }).check({ force: true });
  await tabA.getByLabel(/^Descripción/).fill('Juguetón y cariñoso.');
  await tabA.getByRole('combobox', { name: /^Zona/ }).fill('sarco');
  await tabA.getByRole('option').first().click();
  await tabA.getByRole('button', { name: 'Publicar mascota' }).click();
  await expect(tabA.getByRole('heading', { name: 'Mis mascotas' })).toBeVisible();
  await expect(tabA.getByText('Pipo').first()).toBeVisible();
  await expect(tabB.getByText('Pipo')).toBeVisible(); // no reload

  // 3-4. Pablo opens the profile: no contact; asks to adopt.
  await tabB.getByRole('button', { name: /^Pipo/ }).click();
  await expect(tabB.getByText(/El contacto se desbloquea/)).toBeVisible();
  await tabB.getByRole('button', { name: 'Quiero adoptar' }).click();
  await tabB.getByLabel(/^Mensaje/).fill('Tengo patio');
  await tabB.getByRole('button', { name: 'Enviar solicitud' }).click();
  await expect(tabB.getByText('Tu solicitud está pendiente. El responsable la revisará.')).toBeVisible();

  // 5-6. Ana's indicator rises live; she opens the request and sees Pablo's data and message.
  await expect(tabA.getByRole('navigation').getByText('1 aviso nuevo')).toBeVisible();
  await tabA.getByRole('link', { name: 'Ver solicitudes de Pipo' }).click();
  await expect(tabA.getByText('Pablo Soliz')).toBeVisible();
  await expect(tabA.getByText('Tengo patio')).toBeVisible();

  // 7-8. She accepts; Pablo's catalog drops Pipo and «Mis solicitudes» shows Aceptada with Ana's contact.
  await tabA.getByRole('button', { name: 'Dar en adopción' }).click();
  await tabA.getByRole('dialog').getByRole('button', { name: 'Dar en adopción' }).click();
  await tabB.goto('/#/mis-solicitudes');
  const pipo = tabB.getByRole('listitem').filter({ hasText: 'Pipo' });
  await expect(pipo.getByText('Aceptada')).toBeVisible();
  await expect(pipo.getByText(/70000001/)).toBeVisible();
  await tabB.getByRole('link', { name: 'Explorar' }).click();
  await expect(tabB.getByText('Pipo')).toHaveCount(0);
  await context.close();
});
