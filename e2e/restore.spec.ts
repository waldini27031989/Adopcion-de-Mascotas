import { expect, test } from '@playwright/test';

// CA-016: restoring from one tab resets all tabs; a tab whose user is gone returns to access.
test('CA-016: restore asks for confirmation, then all tabs show demo data and the registered user goes back to access', async ({ browser }) => {
  const context = await browser.newContext();
  const tabA = await context.newPage();
  const tabB = await context.newPage();

  await tabA.goto('/#/acceso');
  await tabA.getByRole('button', { name: /Ana Flores/ }).click();
  await expect(tabA.getByRole('heading', { name: 'Explorar' })).toBeVisible();

  await tabB.goto('/#/acceso');
  await tabB.getByRole('button', { name: 'Registrarme' }).click();
  await tabB.getByLabel(/^Nombre/).fill('Luis Nuevo');
  await tabB.getByLabel(/^Teléfono/).fill('70011122');
  await tabB.getByRole('button', { name: 'Crear usuario y entrar' }).click();
  await expect(tabB.getByRole('heading', { name: 'Explorar' })).toBeVisible();

  // Cancel changes nothing.
  await tabA.getByRole('button', { name: 'Restaurar datos de demostración' }).click();
  await tabA.getByRole('button', { name: 'Cancelar' }).click();
  await expect(tabB.getByRole('heading', { name: 'Explorar' })).toBeVisible();

  // Confirm needs the keyword.
  await tabA.getByRole('button', { name: 'Restaurar datos de demostración' }).click();
  await tabA.getByLabel(/Escribe RESTAURAR/).fill('RESTAURAR');
  await tabA.getByRole('button', { name: 'Sí, restaurar' }).click();

  await expect(tabB.getByText('Los datos se restauraron; elige un usuario.')).toBeVisible();
  await expect(tabA.getByRole('heading', { name: 'Explorar' })).toBeVisible();
  await context.close();
});

// RNF-034: damaged saved data is reported and can be replaced by the demo data.
test('RNF-034: damaged data shows the error screen and restoring brings the app back', async ({ browser }) => {
  // Unreadable saved data, preloaded from a Playwright storage-state file.
  const context = await browser.newContext({ storageState: 'e2e/fixtures/corrupt-storage-state.json' });
  const tab = await context.newPage();
  await tab.goto('/#/acceso');

  await expect(tab.getByRole('heading', { name: 'No pudimos leer los datos guardados' })).toBeVisible();
  await tab.getByRole('button', { name: 'Restaurar datos de demostración' }).click();
  await tab.getByLabel(/Escribe RESTAURAR/).fill('RESTAURAR');
  await tab.getByRole('button', { name: 'Sí, restaurar' }).click();

  await expect(tab.getByRole('heading', { name: 'Entra como…' })).toBeVisible();
  await expect(tab.getByRole('button', { name: /Ana Flores/ })).toBeVisible();
  await context.close();
});
