# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: numeric-wheel.spec.ts >> Numeric input wheel behavior >> mouse wheel over a numeric field does not change its value
- Location: tests\e2e\numeric-wheel.spec.ts:12:3

# Error details

```
Error: expect(locator).toHaveValue(expected) failed

Locator:  getByLabel(/mileage/i)
Expected: "50000"
Received: "50,000"
Timeout:  5000ms

Call log:
  - Expect "toHaveValue" getByLabel(/mileage/i) with timeout 5000ms
  - waiting for getByLabel(/mileage/i)
    13 × locator resolved to <input type="text" id="mileage" value="50,000" inputmode="numeric" placeholder="50000" class="block w-full rounded-xl border bg-white px-3.5 py-2.5 text-[#0F172A] placeholder-gray-400 transition-colors focus:outline-none focus:ring-2 focus:ring-[#1E3A8A] focus:border-[#1E3A8A] disabled:bg-gray-100 disabled:pointer-events-none border-gray-300 "/>
       - unexpected value "50,000"

```

```yaml
- textbox "Mileage":
  - /placeholder: "50000"
  - text: 50,000
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | 
  3  | test.describe('Numeric input wheel behavior', () => {
  4  |   test.beforeEach(async ({ page }) => {
  5  |     page.on('dialog', (dialog) => dialog.accept());
  6  |     await page.goto('/login');
  7  |     await page.getByRole('button', { name: /Owner Demo/i }).first().click();
  8  |     await page.getByRole('button', { name: /Sign in/i }).click();
  9  |     await expect(page).toHaveURL(/.*\/dashboard/);
  10 |   });
  11 | 
  12 |   test('mouse wheel over a numeric field does not change its value', async ({ page }) => {
  13 |     await page.goto('/inventory');
  14 |     await page.getByRole('button', { name: 'Add Car', exact: true }).click();
  15 | 
  16 |     const mileage = page.getByLabel(/mileage/i);
  17 |     await mileage.fill('50000');
> 18 |     await expect(mileage).toHaveValue('50000');
     |                           ^ Error: expect(locator).toHaveValue(expected) failed
  19 | 
  20 |     // Dispatch a wheel event over the field; value must stay unchanged.
  21 |     await mileage.dispatchEvent('wheel', { deltaY: -100 });
  22 |     await expect(mileage).toHaveValue('50000');
  23 | 
  24 |     // Same for purchase price.
  25 |     const price = page.getByLabel(/purchase price/i);
  26 |     await price.fill('2000000');
  27 |     await price.dispatchEvent('wheel', { deltaY: -100 });
  28 |     await expect(price).toHaveValue('2000000');
  29 |   });
  30 | });
  31 | 
```