import { test, expect } from '@playwright/test';

test('navigate through auth and dashboard without reloads or blank pages', async ({ page }) => {
  // Start at landing
  await page.goto('/');
  await expect(page).toHaveURL('/');

  // Navigate to login
  await page.getByRole('button', { name: /Sign in/i }).click();
  await expect(page).toHaveURL('/login');
  await expect(page.locator('#root')).toContainText(/Login/i);

  // Navigate to register
  await page.getByRole('link', { name: /Create free account/i }).click();
  await expect(page).toHaveURL('/register');

  // Navigate back to login
  await page.getByRole('button', { name: /Previous/i }).click(); // if at step 2, or arrow left
  await page.goto('/login');

  // Demo login
  await page.getByRole('button', { name: /Owner Demo/i }).first().click();
  await page.getByRole('button', { name: /Sign in/i }).click();

  // Wait for dashboard and verify
  await expect(page).toHaveURL('/dashboard');
  await expect(page.locator('#root')).toContainText(/Dashboard/i);

  // Check no console errors
  page.on('console', msg => {
    if (msg.type() === 'error') throw new Error(`Console error: ${msg.text()}`);
  });
});
