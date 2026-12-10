import { expect, test } from '@playwright/test';

const LEGEND_EXCERPT =
  'No elegimos a un amigo por su estatura, su color o su nombre. Lo elegimos por la afinidad que tenemos con él.';

test('VD-24: home shows rotating pet photos and legend without users, and CTA opens user selection', async ({ page }) => {
  await page.goto('/#/');

  await expect(page.getByRole('heading', { name: 'Encuentra la mascota que mejor encaja contigo' })).toBeVisible();
  await expect(page.getByText(LEGEND_EXCERPT)).toBeVisible();

  // Users must not appear on the home page.
  await expect(page.getByRole('button', { name: /Ana Flores/ })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Entra como…' })).toHaveCount(0);

  // Indicators allow switching the active hero photo.
  const secondSlide = page.getByRole('button', { name: 'Ver foto 2' });
  await secondSlide.click();
  await expect(secondSlide).toHaveAttribute('aria-current', 'true');

  // CTA opens the simulated user selection view without pet photos (VD-25).
  await page.getByRole('button', { name: 'Buscar mi mascota ideal' }).click();
  await expect(page.getByRole('heading', { name: 'Entra como…' })).toBeVisible();
  await expect(page.locator('img')).toHaveCount(0);
  await expect(page.getByRole('button', { name: /Ana Flores/ })).toBeVisible();

  // Selecting a user completes the flow into Explore.
  await page.getByRole('button', { name: /Ana Flores/ }).click();
  await expect(page.getByRole('heading', { name: 'Explorar' })).toBeVisible();
});
