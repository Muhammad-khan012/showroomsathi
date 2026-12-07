import { test, expect } from '@playwright/test';

test.describe('Numeric input wheel behavior', () => {
  test.beforeEach(async ({ page }) => {
    page.on('dialog', (dialog) => dialog.accept());
    await page.goto('/login');
    await page.getByRole('button', { name: /Owner Demo/i }).first().click();
    await page.getByRole('button', { name: /Sign in/i }).click();
    await expect(page).toHaveURL(/.*\/dashboard/);
  });

  test('mouse wheel over a numeric field does not change its value', async ({ page }) => {
    await page.goto('/inventory');
    await page.getByRole('button', { name: 'Add Car', exact: true }).click();

    const mileage = page.getByLabel(/mileage/i);
    await mileage.fill('50000');
    // The field displays with Pakistani thousands grouping.
    await expect(mileage).toHaveValue('50,000');

    // Dispatch a wheel event over the field; value must stay unchanged.
    await mileage.dispatchEvent('wheel', { deltaY: -100 });
    await expect(mileage).toHaveValue('50,000');

    // Same for purchase price.
    const price = page.getByLabel(/purchase price/i);
    await price.fill('2000000');
    await expect(price).toHaveValue('20,00,000');
    await price.dispatchEvent('wheel', { deltaY: -100 });
    await expect(price).toHaveValue('20,00,000');
  });
});
