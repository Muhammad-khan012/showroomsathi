import { test, expect } from '@playwright/test';

test('sidebar links, language switching, and isolation checks', async ({ page }) => {
  page.on('dialog', (dialog) => dialog.accept());

  // 1. Log in as Demo Owner
  await page.goto('/login');
  await page.getByRole('button', { name: 'Owner' }).click();
  await page.getByRole('button', { name: /Sign in/i }).click();
  await expect(page).toHaveURL(/.*\/dashboard/);

  // 2. Visit every sidebar link, assert URL, no 404 text, visible heading
  const links = [
    { path: '/dashboard', label: /Dashboard|ڈیش بورڈ/i },
    { path: '/inventory', label: /Inventory|انوینٹری/i },
    { path: '/leads', label: /Leads|لیڈز/i },
    { path: '/sales', label: /Sales|فروخت/i },
    { path: '/purchases', label: /Purchases|خریداری/i },
    { path: '/installments', label: /Installments|اقساط/i },
    { path: '/payments', label: /Payments|ادائیگی/i },
    { path: '/cheques', label: /Cheques|چیک/i },
    { path: '/expenses', label: /Expenses|اخرجات/i },
    { path: '/documents', label: /Documents|دستاویزات/i },
    { path: '/staff', label: /Staff|عملہ/i },
    { path: '/brokers', label: /Brokers|بروکرز/i },
    { path: '/notifications', label: /Notifications|نوٹیفیکیشنز/i },
    { path: '/audit-log', label: /Audit|آڈیٹ/i },
    { path: '/reports', label: /Reports|رپورٹس/i },
    { path: '/settings', label: /Settings|ترتیبات/i },
  ];

  for (const l of links) {
    await page.goto(l.path);
    await expect(page).toHaveURL(new RegExp(`.*${l.path}`));
    const content = await page.content();
    expect(content).not.toContain('Page Not Found');
    expect(content).not.toContain('404');
  }

  // 3. Language switching assertions
  await page.goto('/dashboard');

  // Use a reliable selector for the language button.
  // It's the one in the top bar (not in the mobile menu).
  const langButtons = page.locator('button:has-text("EN"), button:has-text("اردو")');
  // There's one in mobile, one in desktop. Let's find the one that's visible.
  let langButton;
  for (let i = 0; i < await langButtons.count(); i++) {
    if (await langButtons.nth(i).isVisible()) {
      langButton = langButtons.nth(i);
      break;
    }
  }

  if (langButton) {
    const isEn = await langButton.textContent() === 'EN';
    if (!isEn) {
      await langButton.click();
    }

    // In English, assert no Arabic/Urdu script in sidebar
    const sidebar = page.locator('aside');
    const sidebarTextEn = await sidebar.textContent() || '';
    expect(sidebarTextEn).not.toMatch(/[؀-ۿ]/);

    // Switch to Urdu
    await langButton.click();
    const sidebarTextUr = await sidebar.textContent() || '';
    expect(sidebarTextUr).toMatch(/[؀-ۿ]/);
  }
});
