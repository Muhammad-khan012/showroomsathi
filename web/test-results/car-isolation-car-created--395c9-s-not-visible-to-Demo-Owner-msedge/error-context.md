# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: car-isolation.spec.ts >> car created by registered owner A is not visible to Demo Owner
- Location: tests\e2e\car-isolation.spec.ts:6:1

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.fill: Test timeout of 30000ms exceeded.
Call log:
  - waiting for getByLabel(/purchase price/i)

```

# Page snapshot

```yaml
- generic [ref=f1e4]:
  - complementary [ref=f1e5]:
    - button "Go to dashboard" [ref=f1e7] [cursor=pointer]:
      - img "Logo" [ref=f1e8]
      - generic [ref=f1e9]: ShowroomSathi
    - navigation [ref=f1e10]:
      - button "ڈیش بورڈ" [ref=f1e11] [cursor=pointer]
      - button "انوینٹری" [ref=f1e17] [cursor=pointer]
      - button "لیڈز" [ref=f1e22] [cursor=pointer]
      - button "فروخت" [ref=f1e27] [cursor=pointer]
      - button "خریداری" [ref=f1e30] [cursor=pointer]
      - button "اقساط" [ref=f1e35] [cursor=pointer]
      - button "ادائیگی" [ref=f1e38] [cursor=pointer]
      - button "چیک" [ref=f1e41] [cursor=pointer]
      - button "اخرجات" [ref=f1e44] [cursor=pointer]
      - button "دستاویزات" [ref=f1e47] [cursor=pointer]
      - button "عملہ" [ref=f1e51] [cursor=pointer]
      - button "بروکرز" [ref=f1e57] [cursor=pointer]
      - button "نوٹیفیکیشنز" [ref=f1e63] [cursor=pointer]
      - button "آڈیٹ لاگ" [ref=f1e67] [cursor=pointer]
      - button "رپورٹس" [ref=f1e70] [cursor=pointer]
      - button "ترتیبات" [ref=f1e73] [cursor=pointer]
    - generic [ref=f1e77]:
      - generic [ref=f1e78]:
        - generic [ref=f1e79]: OAT
        - generic [ref=f1e81]:
          - paragraph [ref=f1e82]: Owner A Test
          - paragraph [ref=f1e83]: OWNER
      - button "Logout" [ref=f1e84] [cursor=pointer]
  - generic [ref=f1e88]:
    - generic [ref=f1e89]:
      - button "Go to dashboard" [ref=f1e92] [cursor=pointer]:
        - img "Logo" [ref=f1e93]
        - generic [ref=f1e94]: ShowroomSathi
      - textbox "Search" [ref=f1e100]
      - generic [ref=f1e101]:
        - button "EN" [ref=f1e102] [cursor=pointer]
        - button [ref=f1e103] [cursor=pointer]
        - button [ref=f1e107] [cursor=pointer]
        - generic [ref=f1e112]:
          - generic [ref=f1e113]: OAT
          - generic [ref=f1e115]:
            - paragraph [ref=f1e116]: Owner A Test
            - paragraph [ref=f1e117]: OWNER
          - button "Logout" [ref=f1e118] [cursor=pointer]
    - generic [ref=f1e119]:
      - generic [ref=f1e120]:
        - generic [ref=f1e121]:
          - heading "Inventory" [level=1] [ref=f1e122]
          - paragraph [ref=f1e123]: Manage your vehicle inventory
        - generic [ref=f1e124]:
          - textbox "Search" [ref=f1e129]
          - button [ref=f1e130] [cursor=pointer]
          - button "Export" [ref=f1e133] [cursor=pointer]
          - button "Add Car" [ref=f1e137] [cursor=pointer]
      - generic [ref=f1e139]:
        - generic [ref=f1e140]:
          - button [ref=f1e141] [cursor=pointer]
          - button [ref=f1e144] [cursor=pointer]
        - paragraph [ref=f1e146]: 0 cars in inventory
      - generic [ref=f1e148]:
        - heading "No cars in inventory" [level=3] [ref=f1e152]
        - paragraph [ref=f1e153]: Add your first car to get started.
      - generic [ref=f1e157]:
        - heading "Add Car" [level=3] [ref=f1e159]
        - generic [ref=f1e161]:
          - generic [ref=f1e162]:
            - generic [ref=f1e164]:
              - generic [ref=f1e165]: Make
              - textbox "Make" [ref=f1e167]:
                - /placeholder: Toyota
                - text: Toyota
            - generic [ref=f1e169]:
              - generic [ref=f1e170]: Model
              - textbox "Model" [ref=f1e172]:
                - /placeholder: Corolla
                - text: Corolla
          - generic [ref=f1e173]:
            - generic [ref=f1e175]:
              - generic [ref=f1e176]: Year
              - generic [ref=f1e177]:
                - textbox "Year" [active] [ref=f1e178]:
                  - /placeholder: "0"
                  - text: 2,023
                - paragraph [ref=f1e179]: e.g. 2023
            - generic [ref=f1e181]:
              - generic [ref=f1e182]: Color
              - textbox "Color" [ref=f1e184]:
                - /placeholder: White
          - generic [ref=f1e185]:
            - generic [ref=f1e187]:
              - generic [ref=f1e188]: Transmission
              - combobox "Transmission" [ref=f1e190]:
                - option "Select transmission" [selected]
                - option "Automatic"
                - option "Manual"
            - generic [ref=f1e192]:
              - generic [ref=f1e193]: Fuel Type
              - combobox "Fuel Type" [ref=f1e195]:
                - option "Select fuel type" [selected]
                - option "Petrol"
                - option "Diesel"
                - option "Hybrid"
                - option "Electric"
          - generic [ref=f1e196]:
            - generic [ref=f1e198]:
              - generic [ref=f1e199]: Mileage
              - generic [ref=f1e200]:
                - textbox "Mileage" [ref=f1e201]:
                  - /placeholder: "50000"
                - paragraph [ref=f1e202]: e.g. 50,000 km
            - generic [ref=f1e204]:
              - generic [ref=f1e205]: Engine Capacity
              - generic [ref=f1e206]:
                - textbox "Engine Capacity" [ref=f1e207]:
                  - /placeholder: "1500"
                - paragraph [ref=f1e208]: e.g. 1,500 cc
          - generic [ref=f1e209]:
            - generic [ref=f1e211]:
              - generic [ref=f1e212]: Registration City
              - textbox "Registration City" [ref=f1e214]:
                - /placeholder: Peshawar
            - generic [ref=f1e216]:
              - generic [ref=f1e217]: Registration No.
              - textbox "Registration No." [ref=f1e219]:
                - /placeholder: A-123
          - generic [ref=f1e220]:
            - generic [ref=f1e222]:
              - generic [ref=f1e223]: Number of Owners
              - generic [ref=f1e224]:
                - textbox "Number of Owners" [ref=f1e225]:
                  - /placeholder: "0"
                  - text: "1"
                - paragraph [ref=f1e226]: 1, 2, 3…
            - generic [ref=f1e228]:
              - generic [ref=f1e229]: Assembly
              - combobox "Assembly" [ref=f1e231]:
                - option "Local" [selected]
                - option "Imported"
          - generic [ref=f1e232]:
            - generic [ref=f1e234]:
              - generic [ref=f1e235]: Condition Rating
              - generic [ref=f1e236]:
                - textbox "Condition Rating" [ref=f1e237]:
                  - /placeholder: "0"
                  - text: "8"
                - paragraph [ref=f1e238]: 1 (poor) to 10 (excellent)
            - generic [ref=f1e240]:
              - generic [ref=f1e241]: Status
              - combobox "Status" [ref=f1e243]:
                - option "In Stock" [selected]
                - option "Booked"
                - option "Sold"
                - option "Under Repair"
                - option "Consignment"
          - generic [ref=f1e245]:
            - generic [ref=f1e246]: purchasePrice
            - generic [ref=f1e247]:
              - textbox "purchasePrice" [ref=f1e248]:
                - /placeholder: "0"
              - paragraph [ref=f1e249]: e.g. 20,00,000 = 20 Lakh
          - generic [ref=f1e251]:
            - generic [ref=f1e252]: Notes
            - textbox "Notes" [ref=f1e254]:
              - /placeholder: Optional notes
          - generic [ref=f1e256]:
            - generic [ref=f1e257]: description
            - textbox "description" [ref=f1e259]:
              - /placeholder: Short description
          - generic [ref=f1e260]:
            - button "Cancel" [ref=f1e261] [cursor=pointer]
            - button "Save" [ref=f1e262] [cursor=pointer]
        - generic [ref=f1e263]:
          - button "Cancel" [ref=f1e264] [cursor=pointer]
          - button "Confirm" [ref=f1e265] [cursor=pointer]
```

# Test source

```ts
  1  | // Cross-showroom isolation: a car registered by owner A must NOT appear
  2  | // in Demo Owner's inventory list after logout/login.
  3  | 
  4  | import { test, expect } from '@playwright/test';
  5  | 
  6  | test('car created by registered owner A is not visible to Demo Owner', async ({ page }) => {
  7  |   // Accept any confirm dialogs (logout confirmation)
  8  |   page.on('dialog', (dialog) => dialog.accept());
  9  | 
  10 |   // Helper: login via demo credentials box
  11 |   async function loginAsDemoOwner() {
  12 |     await page.goto('/login');
  13 |     await page.getByRole('button', { name: /Owner Demo/i }).first().click();
  14 |     await page.getByRole('button', { name: /Sign in/i }).click();
  15 |     await expect(page).toHaveURL(/.*\/dashboard/);
  16 |   }
  17 | 
  18 |   // Helper: register owner A and add a car
  19 |   async function registerOwnerAAndAddCar() {
  20 |     await page.goto('/register');
  21 | 
  22 |     // Step 1: account
  23 |     await page.getByLabel(/name/i).fill('Owner A Test');
  24 |     await page.getByLabel(/email/i).fill(`ownerA_${Date.now()}@test.pk`);
  25 |     await page.getByLabel(/password/i).fill('Showroom@2026!');
  26 |     await page.getByRole('button', { name: /Next/i }).click();
  27 | 
  28 |     // Step 2: showroom
  29 |     await page.getByLabel(/showroom name/i).fill("Owner A's Showroom");
  30 |     await page.getByLabel(/city/i).fill('Peshawar');
  31 |     await page.getByRole('button', { name: /Create free account/i }).click();
  32 |     await expect(page).toHaveURL(/.*\/dashboard/);
  33 | 
  34 |     // Navigate to Inventory and add a car
  35 |     await page.goto('/inventory');
  36 |     await page.getByRole('button', { name: 'Add Car', exact: true }).click();
  37 |     await page.getByLabel(/make/i).fill('Toyota');
  38 |     await page.getByLabel(/model/i).fill('Corolla');
  39 |     await page.getByLabel(/year/i).fill('2023');
> 40 |     await page.getByLabel(/purchase price/i).fill('5500000');
     |                                              ^ Error: locator.fill: Test timeout of 30000ms exceeded.
  41 |     await page.getByRole('button', { name: /save/i }).click();
  42 | 
  43 |     // Positive check: owner A DOES see the car before logout
  44 |     await expect(page.locator('text=Corolla')).toBeVisible();
  45 |   }
  46 | 
  47 |   // 1. Register owner A and add a car
  48 |   await registerOwnerAAndAddCar();
  49 | 
  50 |   // 2. Log out
  51 |   await page.getByRole('button', { name: /Log out/i }).click();
  52 |   await expect(page).toHaveURL(/.*\/login/);
  53 | 
  54 |   // 3. Log in as Demo Owner
  55 |   await loginAsDemoOwner();
  56 | 
  57 |   // 4. Navigate to Inventory and assert owner A's car is NOT visible
  58 |   await page.goto('/inventory');
  59 |   await expect(page.locator('text=Corolla')).not.toBeVisible();
  60 |   await expect(page.locator('text=Toyota')).not.toBeVisible();
  61 | });
  62 | 
```