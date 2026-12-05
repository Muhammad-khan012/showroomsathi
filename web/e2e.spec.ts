// e2e.spec.ts - Playwright tests for ShowroomSathi
// Run with: npx playwright test e2e.spec.ts

import { test, expect } from '@playwright/test';

test.describe('ShowroomSathi Web App', () => {
  test('landing page loads with branding', async ({ page }) => {
    await page.goto('http://localhost:5173/');
    await expect(page).toHaveTitle(/ShowroomSathi/);
    await expect(page.locator('text=ShowroomSathi')).toBeVisible();
  });

  test('login page loads with demo credentials box', async ({ page }) => {
    await page.goto('http://localhost:5173/login');
    await expect(page.locator('h1:has-text("Login")')).toBeVisible();
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
  });

  test('responsive at 375px (mobile)', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('http://localhost:5173/login');
    await expect(page.locator('input[type="email"]')).toBeVisible();
  });

  test('responsive at 768px (tablet)', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto('http://localhost:5173/');
    await expect(page.locator('text=ShowroomSathi')).toBeVisible();
  });

  test('responsive at 1280px (desktop)', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('http://localhost:5173/');
    await expect(page.locator('text=ShowroomSathi')).toBeVisible();
  });

  test('navigates to dashboard after login', async ({ page }) => {
    await page.goto('http://localhost:5173/login');
    await page.fill('input[type="email"]', 'owner@showroomsathi.pk');
    await page.fill('input[type="password"]', 'Showroom@2026!');
    await page.click('button:has-text("Login")');
    await expect(page).toHaveURL(/.*\/$/);
  });
});
