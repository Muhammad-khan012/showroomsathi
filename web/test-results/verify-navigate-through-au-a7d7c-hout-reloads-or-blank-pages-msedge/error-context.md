# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: verify.spec.ts >> navigate through auth and dashboard without reloads or blank pages
- Location: tests\e2e\verify.spec.ts:3:1

# Error details

```
Error: locator.click: Error: strict mode violation: getByRole('button', { name: /Sign in/i }) resolved to 2 elements:
    1) <button class="inline-flex items-center justify-center rounded-xl font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none text-gray-600 hover:bg-gray-100 hover:text-[#0F172A] focus:ring-[#1E3A8A]/30 px-4 py-2.5 text-sm  text-sm">Sign in</button> aka getByRole('navigation').getByRole('button', { name: 'Sign in' })
    2) <button class="inline-flex items-center justify-center rounded-xl font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none border border-gray-300 text-[#0F172A] hover:bg-gray-100 focus:ring-[#1E3A8A]/30 px-4 py-2.5 text-sm  text-lg px-8 py-3">Sign in</button> aka getByRole('main').getByRole('button', { name: 'Sign in' })

Call log:
  - waiting for getByRole('button', { name: /Sign in/i })

```

# Page snapshot

```yaml
- generic [ref=e4]:
  - navigation [ref=e5]:
    - generic [ref=e6]:
      - img "ShowroomSathi" [ref=e7]
      - generic [ref=e8]: ShowroomSathi
    - generic [ref=e9]:
      - button "اردو" [ref=e10] [cursor=pointer]
      - button "Sign in" [ref=e11] [cursor=pointer]
      - button "Create free account" [ref=e12] [cursor=pointer]
  - main [ref=e15]:
    - generic [ref=e17]:
      - generic [ref=e18]: Built for Pakistani showrooms
      - heading "Your showroom, in your pocket." [level=1] [ref=e22]
      - paragraph [ref=e23]: Manage cars, customers, installments and profit from one simple app, in English and Urdu.
      - generic [ref=e24]:
        - button "Get started" [ref=e25] [cursor=pointer]
        - button "Sign in" [ref=e28] [cursor=pointer]
      - generic [ref=e29]:
        - generic [ref=e30]: Stock and sales
        - generic [ref=e35]: Installments
        - generic [ref=e40]: Full Urdu support
    - generic [ref=e47]:
      - generic [ref=e48]:
        - generic [ref=e49]: "4"
        - generic [ref=e50]: User roles
      - generic [ref=e51]:
        - generic [ref=e52]: "6"
        - generic [ref=e53]: Payment methods
      - generic [ref=e54]:
        - generic [ref=e55]: "2"
        - generic [ref=e56]: Languages
      - generic [ref=e57]:
        - generic [ref=e58]: PKR
        - generic [ref=e59]: Lakh / Crore format
    - generic [ref=e60]:
      - generic [ref=e61]:
        - heading "Features" [level=2] [ref=e62]
        - paragraph [ref=e63]: Everything a showroom owner needs, without the paperwork.
      - generic [ref=e64]:
        - generic [ref=e66]:
          - heading "Inventory" [level=3] [ref=e72]
          - paragraph [ref=e73]: Track every car, photo, price and status in one place.
        - generic [ref=e75]:
          - heading "Leads" [level=3] [ref=e82]
          - paragraph [ref=e83]: Follow up with buyers and never lose a customer.
        - generic [ref=e85]:
          - heading "Installments" [level=3] [ref=e89]
          - paragraph [ref=e90]: Plans, due dates, late fees and WhatsApp reminders.
        - generic [ref=e92]:
          - heading "Works offline" [level=3] [ref=e96]
          - paragraph [ref=e97]: Keep working without internet and sync later.
        - generic [ref=e99]:
          - heading "Language" [level=3] [ref=e104]
          - paragraph [ref=e105]: Full Urdu support with right-to-left layout.
        - generic [ref=e107]:
          - heading "Role based access" [level=3] [ref=e111]
          - paragraph [ref=e112]: Owner, manager, salesman and accountant see only what they need.
    - generic [ref=e113]:
      - heading "FAQs" [level=2] [ref=e115]
      - generic [ref=e116]:
        - generic [ref=e117]:
          - paragraph [ref=e118]: What is ShowroomSathi?
          - paragraph [ref=e119]: "A showroom management system for car dealers in Pakistan: stock, sales, leads, installments and reports."
        - generic [ref=e120]:
          - paragraph [ref=e121]: Can I use it in Urdu?
          - paragraph [ref=e122]: Yes. Switch the language any time and the whole app turns right-to-left.
        - generic [ref=e123]:
          - paragraph [ref=e124]: What if my internet is slow?
          - paragraph [ref=e125]: The app is built to keep working offline and sync your changes when you are back online.
    - generic [ref=e126]:
      - heading "Ready to organise your showroom?" [level=2] [ref=e127]
      - paragraph [ref=e128]: Create your account and add your first car in minutes.
      - button "Create free account" [ref=e129] [cursor=pointer]
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | 
  3  | test('navigate through auth and dashboard without reloads or blank pages', async ({ page }) => {
  4  |   // Start at landing
  5  |   await page.goto('/');
  6  |   await expect(page).toHaveURL('/');
  7  | 
  8  |   // Navigate to login
> 9  |   await page.getByRole('button', { name: /Sign in/i }).click();
     |                                                        ^ Error: locator.click: Error: strict mode violation: getByRole('button', { name: /Sign in/i }) resolved to 2 elements:
  10 |   await expect(page).toHaveURL('/login');
  11 |   await expect(page.locator('#root')).toContainText(/Login/i);
  12 | 
  13 |   // Navigate to register
  14 |   await page.getByRole('link', { name: /Create free account/i }).click();
  15 |   await expect(page).toHaveURL('/register');
  16 | 
  17 |   // Navigate back to login
  18 |   await page.getByRole('button', { name: /Previous/i }).click(); // if at step 2, or arrow left
  19 |   await page.goto('/login');
  20 | 
  21 |   // Demo login
  22 |   await page.getByRole('button', { name: /Owner Demo/i }).first().click();
  23 |   await page.getByRole('button', { name: /Sign in/i }).click();
  24 | 
  25 |   // Wait for dashboard and verify
  26 |   await expect(page).toHaveURL('/dashboard');
  27 |   await expect(page.locator('#root')).toContainText(/Dashboard/i);
  28 | 
  29 |   // Check no console errors
  30 |   page.on('console', msg => {
  31 |     if (msg.type() === 'error') throw new Error(`Console error: ${msg.text()}`);
  32 |   });
  33 | });
  34 | 
```