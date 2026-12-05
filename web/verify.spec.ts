import { test, expect } from '@playwright/test';

test.describe('ShowroomSathi Web App Verification', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:5173/login');
  });

  test('login page loads correctly', async ({ page }) => {
    await expect(page.locator('h1')).toContainText('Login');
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
    await page.screenshot({ path: 'docs/screenshots/after/login.png', fullPage: true });
  });

  test('login as owner and navigate all pages', async ({ page }) => {
    // Login
    await page.fill('input[type="email"]', 'owner@showroomsathi.pk');
    await page.fill('input[type="password"]', 'Showroom@2026!');
    await page.click('button:has-text("Login")');
    await page.waitForURL('**/');

    await page.screenshot({ path: 'docs/screenshots/after/dashboard.png', fullPage: true });

    // Navigate to each sidebar page
    const pages = [
      { name: 'Inventory', path: '/inventory' },
      { name: 'Leads', path: '/leads' },
      { name: 'Sales', path: '/sales' },
      { name: 'Purchases', path: '/purchases' },
      { name: 'Installments', path: '/installments' },
      { name: 'Reports', path: '/reports' },
      { name: 'Settings', path: '/settings' },
    ];

    for (const p of pages) {
      await page.goto(`http://localhost:5173${p.path}`);
      await page.waitForTimeout(1000);
      await page.screenshot({ path: `docs/screenshots/after/${p.name.toLowerCase()}.png`, fullPage: true });
      const title = await page.locator('h1').textContent();
      console.log(`${p.name}: ${title}`);
    }
  });
});
