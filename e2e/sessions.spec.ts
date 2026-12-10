import { expect, test, type Browser, type Page } from '@playwright/test';

// Texts as shown to the user (i18n/es.ts).
const HEADING_ACCESS = 'Entra como…';
const HEADING_EXPLORE = 'Explorar';

async function openTab(page: Page) {
  await page.goto('/#/acceso');
  await expect(page.getByRole('heading', { name: HEADING_ACCESS })).toBeVisible();
}

async function enterAs(page: Page, name: string) {
  await page.getByRole('button', { name: new RegExp(name) }).click();
  await expect(page.getByRole('heading', { name: HEADING_EXPLORE })).toBeVisible();
}

/** A fresh browser profile: empty LocalStorage, so the demo data loads. */
async function freshContext(browser: Browser) {
  const context = await browser.newContext();
  return { context, tabA: await context.newPage(), tabB: await context.newPage() };
}

test('CA-013: sessions are independent per tab', async ({ browser }) => {
  const { context, tabA, tabB } = await freshContext(browser);
  await openTab(tabA);
  await openTab(tabB);
  await enterAs(tabA, 'Ana Flores');
  await enterAs(tabB, 'Luis Vargas');

  await tabA.reload();
  await expect(tabA.getByText('Ana Flores')).toBeVisible(); // reload keeps the session
  await expect(tabB.getByText('Luis Vargas')).toBeVisible();

  await tabA.getByRole('button', { name: 'Cerrar sesión' }).click();
  await expect(tabA.getByRole('heading', { name: HEADING_ACCESS })).toBeVisible();
  await expect(tabB.getByText('Luis Vargas')).toBeVisible(); // the other tab keeps its user

  const tabC = await context.newPage(); // a new tab does not inherit another tab's session
  await tabC.goto('/#/explorar');
  await expect(tabC.getByRole('heading', { name: HEADING_ACCESS })).toBeVisible();
  await context.close();
});

test('CA-015: data persists, the demo data is not loaded again, and a new tab asks who you are', async ({ browser }) => {
  const { context, tabA } = await freshContext(browser);
  await openTab(tabA);
  await tabA.getByRole('button', { name: 'Registrarme' }).click();
  const dialog = tabA.getByRole('region', { name: 'Crea tu usuario' });
  await dialog.getByLabel(/Nombre/).fill('Rosa Quispe');
  await dialog.getByLabel('Correo').fill('rosa@mail.com');
  await dialog.getByRole('button', { name: 'Crear usuario y entrar' }).click();
  await expect(tabA.getByRole('heading', { name: HEADING_EXPLORE })).toBeVisible();

  await tabA.reload();
  await expect(tabA.getByText('Rosa Quispe')).toBeVisible(); // session survives a reload

  // "Close and reopen the browser": LocalStorage is kept, SessionStorage is lost.
  const saved = await context.storageState();
  await context.close();
  const reopened = await browser.newContext({ storageState: saved });
  const page = await reopened.newPage();
  await page.goto('/#/explorar');
  await expect(page.getByRole('heading', { name: HEADING_ACCESS })).toBeVisible(); // asks to choose
  await expect(page.getByRole('button', { name: /Rosa Quispe/ })).toBeVisible(); // user kept
  await expect(page.getByRole('button', { name: /Ana Flores/ })).toHaveCount(1); // seed not duplicated
  await reopened.close();
});

test('CA-018: a repeated contact is refused and the existing user is suggested', async ({ browser }) => {
  const { context, tabA } = await freshContext(browser);
  await openTab(tabA);
  await tabA.getByRole('button', { name: 'Registrarme' }).click();
  const dialog = tabA.getByRole('region', { name: 'Crea tu usuario' });
  await dialog.getByLabel(/Nombre/).fill('Otra Ana');
  await dialog.getByLabel('Teléfono').fill('591-7000-0001'); // Ana's phone written differently
  await dialog.getByRole('button', { name: 'Crear usuario y entrar' }).click();
  await expect(dialog.getByText('Ese contacto ya está registrado. Elígelo de la lista.')).toBeVisible();
  await dialog.getByRole('button', { name: 'Entrar como Ana Flores' }).click();
  await expect(tabA.getByText('Ana Flores')).toBeVisible();
  await context.close();
});

test('RF-002 / CA-014 (access screen): another tab lists a new user live and keeps what is being typed', async ({ browser }) => {
  const { context, tabA, tabB } = await freshContext(browser);
  await openTab(tabA);
  await openTab(tabB);

  // Tab B has the registration form half filled.
  await tabB.getByRole('button', { name: 'Registrarme' }).click();
  const formB = tabB.getByRole('region', { name: 'Crea tu usuario' });
  await formB.getByLabel(/Nombre/).fill('Pedro a medias');

  // Tab A registers someone.
  await tabA.getByRole('button', { name: 'Registrarme' }).click();
  const formA = tabA.getByRole('region', { name: 'Crea tu usuario' });
  await formA.getByLabel(/Nombre/).fill('Rosa Quispe');
  await formA.getByLabel('Teléfono').fill('71111111');
  await formA.getByRole('button', { name: 'Crear usuario y entrar' }).click();
  await expect(tabA.getByRole('heading', { name: HEADING_EXPLORE })).toBeVisible();

  // B keeps its half-filled form untouched; returning to the list shows Rosa live without a reload.
  await expect(formB.getByLabel(/Nombre/)).toHaveValue('Pedro a medias');
  await expect(tabB.getByRole('button', { name: /Ana Flores/ })).toHaveCount(0);
  await formB.getByRole('button', { name: 'Cancelar' }).click();
  await expect(tabB.getByRole('button', { name: /Rosa Quispe/ })).toBeVisible({ timeout: 1000 });
  await context.close();
});

test('RF-002: an empty or malformed registration shows marked errors, focuses the first one and creates nothing', async ({ browser }) => {
  const { context, tabA } = await freshContext(browser);
  await openTab(tabA);
  await tabA.getByRole('button', { name: 'Registrarme' }).click();
  const dialog = tabA.getByRole('region', { name: 'Crea tu usuario' });

  await dialog.getByRole('button', { name: 'Crear usuario y entrar' }).click();
  await expect(dialog.getByRole('alert')).toHaveText('Revisa los campos marcados.');
  await expect(dialog.getByText('Escribe tu nombre.')).toBeVisible();
  await expect(dialog.getByLabel(/Nombre/)).toHaveAttribute('aria-invalid', 'true');
  await expect(dialog.getByLabel(/Nombre/)).toBeFocused();

  await dialog.getByLabel(/Nombre/).fill('Nuevo Usuario');
  await dialog.getByLabel('Teléfono').fill('abc');
  await dialog.getByRole('button', { name: 'Crear usuario y entrar' }).click();
  await expect(dialog.getByText('Revisa el teléfono: solo números, de 7 a 15 dígitos.')).toBeVisible();
  await expect(dialog.getByLabel('Teléfono')).toBeFocused();
  await expect(tabA.getByRole('heading', { name: HEADING_EXPLORE })).toHaveCount(0); // still not signed in
  await expect(dialog).toBeVisible();
  await context.close();
});
