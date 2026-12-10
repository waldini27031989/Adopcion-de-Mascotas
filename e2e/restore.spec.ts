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
  await tabA.getByLabel(/RESTAURAR/).fill('RESTAURAR');
  await tabA.getByRole('button', { name: 'Sí, restaurar' }).click();

  await expect(tabB.getByText('Los datos se restauraron; elige un usuario.')).toBeVisible();
  await expect(tabA.getByRole('heading', { name: 'Explorar' })).toBeVisible();
  await context.close();
});
