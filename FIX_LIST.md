# FIX_LIST.md

| # | Page | What is Broken | Cause (File) | Backend Exists | DB Change | Priority |
|---|------|----------------|--------------|----------------|-----------|----------|
| 1 | Dashboard | ~~Hardcoded stats (245000, 1850000, 28, 45600000), hardcoded recent activity, stock aging~~ | `web/src/pages/dashboard/DashboardPage.tsx:27-55,62-90,104-116` | Yes (`/dashboard`) | No | P0 |
| 2 | Sales | ~~Hardcoded stat cards (245000, 1850000, 8), Add/View buttons not wired~~ | `web/src/pages/sales/SalesPage.tsx:63-66,57-59,106` | Yes (`/sales` GET/POST) | No | P0 |
| 3 | Purchases | ~~Hardcoded stat cards (12500000, 3, 12), Add/View buttons not wired~~ | `web/src/pages/purchases/PurchasesPage.tsx:63-66,57-59,106` | Yes (`/purchases` GET/POST) | No | P0 |
| 4 | Inventory | ~~Add/Export/Download buttons not wired; no modal for add car~~ | `web/src/pages/inventory/InventoryPage.tsx:89-94,136-138` | Yes (`/cars` GET/POST) | No | P0 |
| 5 | Leads | ~~"Make" column shows `lead.status` instead of make; Edit/View buttons dead~~ | `web/src/pages/leads/LeadsPage.tsx:106,124-125` | Yes (`/leads` GET/POST) | No | P0 |
| 6 | Installments | ~~Entirely hardcoded (8, 3, 345000, 3 rows), Pay button dead~~ | `web/src/pages/installments/InstallmentsPage.tsx:25-28,45-59` | Yes (`/installments` GET/POST) | No | P0 |
| 7 | Reports | ~~Export PDF/Excel buttons dead; chart is custom bar not real lib~~ | `web/src/pages/reports/ReportsPage.tsx:80-85,112-117,193-228` | Yes (`/reports/summary`) | No | P1 |
| 8 | Settings | ~~Dark mode not persisted; Logo upload missing; Save calls no API~~ | `web/src/pages/settings/SettingsPage.tsx:12,48,86` | Partial (`/showroom` PATCH) | No | P1 |
| 9 | Register | Step 2 showroom fields sent in same call; no validation per step | `web/src/pages/auth/RegisterPage.tsx:42-51,118-144` | Yes (`/auth/register`) | No | P1 |
| 10 | Role Permissions | Frontend filters menu only; no backend guards on routes/API | `web/src/components/layout/ShellLayout.tsx:11,51` | Partial (middleware exists) | No | P1 |
| 11 | Header Logo | ~~Logo clickable but goes nowhere (looks like logout)~~ | `web/src/components/layout/ShellLayout.tsx:76,174` | N/A | No | P2 |
| 12 | i18n EN/UR | Missing UR keys (e.g., `addSale`); mixed EN/UR in UR file | `web/src/locales/ur.json:33,168,172,178,255-257` | N/A | No | P1 |
| 13 | Urdu Font Size | Nastaliq too small; line-height 1.9 but no font-size boost | `web/src/index.css:28-31` | N/A | No | P2 |