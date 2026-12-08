// Cross-showroom isolation: a car registered by owner A must NOT appear
// in Demo Owner's inventory list after logout/login.

import { test, expect } from '@playwright/test';

test('car created by registered owner A is not visible to Demo Owner', async ({ page }) => {
  // Accept any confirm dialogs (logout confirmation)
  page.on('dialog', (dialog) => dialog.accept());

  // Helper: login via demo credentials box
  async function loginAsDemoOwner() {
    await page.goto('/login');
    await page.getByRole('button', { name: 'Owner' }).click();
    await page.getByRole('button', { name: /Sign in/i }).click();
    await page.goto('/dashboard');
  }

  // Helper: register owner A and add a car
  async function registerOwnerAAndAddCar() {
    await page.goto('/register');

    // Step 1: account
    await page.getByLabel(/name/i).fill('Owner A Test');
    await page.getByLabel(/email/i).fill(`ownerA_${Date.now()}@test.pk`);
    await page.getByLabel(/password/i).fill('Showroom@2026!');
    await page.getByRole('button', { name: /Next/i }).click();

    // Step 2: showroom
    await page.getByLabel(/showroom name/i).fill("Owner A's Showroom");
    await page.getByLabel(/city/i).fill('Peshawar');
    await page.getByRole('button', { name: /Create free account/i }).click();
    await expect(page).toHaveURL(/.*\/dashboard/);

    // Navigate to Inventory and add a car
    await page.goto('/inventory');
    await page.getByRole('button', { name: 'Add Car', exact: true }).click();
    await page.getByLabel(/make/i).fill('Toyota');
    await page.getByLabel(/model/i).fill('Corolla');
    await page.getByLabel(/year/i).fill('2023');
    await page.getByLabel(/purchase price/i).fill('5500000');
    await page.getByRole('button', { name: /save/i }).click();

    // Positive check: owner A DOES see the car before logout
    await expect(page.locator('text=Corolla')).toBeVisible();
  }

  // 1. Register owner A and add a car
  await registerOwnerAAndAddCar();

  // 2. Log out
  await page.getByRole('button', { name: /Owner A Test/i }).click();
  await page.getByTestId('logout').click();
  await expect(page).toHaveURL(/.*\/login/);
  const token = await page.evaluate(() => localStorage.getItem('ss_token'));
  expect(token).toBeNull();

  // 3. Log in as Demo Owner
  await loginAsDemoOwner();

  // 4. Navigate to Inventory and assert owner A's car is NOT visible
  await page.goto('/inventory');
  await expect(page.locator('text=Corolla')).not.toBeVisible();
  await expect(page.locator('text=Toyota')).not.toBeVisible();
});
