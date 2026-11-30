# ShowroomSathi — Audit Findings

**Date:** 2026-11-27  
**Scope:** Root monorepo, `backend/`, `web/`  
**Status:** All findings verified against running code

---

## 1. Tailwind CSS / styling root cause — CONFIRMED

**Finding:** Tailwind is not being applied at all. The page shows default browser fonts, blue underlined links, grey buttons, everything stacked.

**Root causes:**
- `web/tailwind.config.js` **does not exist**. Tailwind has no content paths, no theme, no plugins.
- `web/postcss.config.js` **does not exist**. PostCSS has no `tailwindcss`/`autoprefixer` plugins, so even if Tailwind were present it would not be processed.
- `web/src/index.css` contains custom CSS variables (`--text`, `--bg`, etc.) but **no** `@tailwind base; @tailwind components; @tailwind utilities;` directives.
- `web/src/App.css` (leftover Vite template CSS) is imported by `App.tsx`. It defines `#root { width: 1126px; max-width: 100%; margin: 0 auto; text-align: center; ... }` and centered body rules that constrain and centre the whole app, breaking layout.
- `web/index.html` has `<title>web</title>` (Vite default) and references `/favicon.svg`.

**Fix:**
- Create `web/tailwind.config.js` with content `"./index.html", "./src/**/*.{ts,tsx}"` and brand theme tokens (primary #1E3A8A, amber #F59E0B, etc.).
- Create `web/postcss.config.js` with `tailwindcss` and `autoprefixer`.
- Replace `web/src/index.css` with the three `@tailwind` directives plus brand layer.
- Remove `App.css` import and delete `App.css`; remove `#root` centering rules.
- Set `<title>ShowroomSathi</title>` in `index.html`.

---

## 2. Dependency / workspace problems — CONFIRMED

**2a. Broken `mobile` workspace**
- Root `package.json` declares `workspaces: ["backend", "web", "mobile"]`.
- `mobile/` directory **does not exist** (empty). `package-lock.json` has **no `mobile` entry** in `packages`.
- `npm install` at root will fail or produce an inconsistent lockfile.

**Fix:** Remove `"mobile"` from root `package.json` workspaces until a real Expo app exists in `mobile/`. Regenerate lockfile cleanly (delete `node_modules` + `package-lock.json`, `npm install` at root).

**2b. React/TypeScript version mix**
- Root `node_modules`: `react@19.3.1`, `typescript@7.0.2` (hoisted peers).
- `web/`: `react@18.3.1`, `typescript@5.9.3`.
- `backend/`: `typescript@5.9.3`.
- Mixed React 18/19 and TS 5/7 can cause hook/runtime errors and type-check failures.

**Fix:** Pin React 18.3.1 and TypeScript 5.x everywhere; delete all `node_modules` and `package-lock.json`, run `npm install` at root.

**2c. Redundant `install:all` script**
- Root `package.json` has `"install:all": "npm install && npm install -w backend && npm install -w web && npm install -w mobile"` — redundant and wrong with workspaces (references missing `mobile`).

**Fix:** Replace with a simple `npm install` at root; update `README.md`.

**2d. `.gitignore` ignores migrations and `.vscode/`**
- `/backend/prisma/migrations/` is ignored — migrations MUST be committed (per spec).
- `.vscode/` is entirely ignored — spec requires allowing `.vscode/settings.json` and `.vscode/extensions.json`.

**Fix:** Remove the `/backend/prisma/migrations/` line. Change `.vscode/` to ignore everything except `settings.json` and `extensions.json`.

**2e. Compiled output / stray .js files**
- `backend/dist/` contains the compiled CommonJS build (`index.js`, `controllers/`, `middleware/`, `routes/`, `utils/`). `dist/` is already in root `.gitignore` — verify.
- No stray `.js` files beside `.ts` sources in `backend/src/` (confirmed — only `.ts` present).
- `tsx watch src/index.ts` runs TypeScript directly — correct, no change needed.

**Fix:** Verify `dist/` is in `.gitignore` (it is). No stray build files to delete.

**2f. Missing backend libraries**
- `backend/package.json` is missing: `multer`, `pdfkit`, `qrcode`, `swagger-ui-express`, `uuid`, `express-async-errors`, `morgan`, `exceljs`/`csv-parse`, `express-validator`-style Zod already present.
- Need dev types: `@types/pdfkit`, `@types/qrcode`, `@types/multer`, `@types/uuid`, `@types/morgan`, `@types/exceljs`.

**Fix:** Add dependencies as each module is implemented.

**2g. MySQL fail-friendly message**
- Not implemented. `.env` default DB URL `mysql://root:root@localhost:3306/showroomsathi` is kept.

**Fail:** if MySQL is not reachable, Prisma throws a raw connection error — unfriendly.

**Fix:** Add a startup DB-connect check that prints a friendly message with Docker (`docker-compose up -d`) and local MySQL options. Document both in README.

**2h. JWT_SECRET validation + refresh flow**
- `backend/src/utils/env.ts` already validates `JWT_SECRET` min 16 chars at startup (exits with friendly message). ✅
- `backend/src/utils/jwt.ts` already has `signRefreshToken` (30d) and `signAccessToken`. ✅
- But there is **no `/auth/refresh` route** to exchange a refresh token for a new access token. No logout endpoint. No forgot/reset password routes.

**Fix:** Add POST `/auth/refresh`, POST `/auth/logout`, POST `/auth/forgot-password`, POST `/auth/reset-password/:token`.

---

## 3. Missing backend modules — CONFIRMED

`backend/src/routes/index.ts` only mounts `/auth` and `/showrooms`. The spec requires:
- Inventory (cars), Leads, Sales, Purchases, Installments, Payments/Ledger, Cheques, Expenses, Documents/Transfer, Staff, Brokers, Reports, Notifications, Audit log, Sync.

Prisma `schema.prisma` already defines all these models (Car, Lead, Sale, Purchase, InstallmentPlan, Installment, Payment, Cheque, LedgerEntry, Expense, Employee, Attendance, Payroll, CommissionRule, BrokerCommission, Notification, AuditLog, SyncLog, TransferTracking, CarDocument, InspectionChecklist, Customer, Booking, etc.) — the schema is comprehensive. **No routes/controllers/services exist for any of them.**

---

## 4. Frontend — CONFIRMED

- `web/src/App.tsx` is a single-file monolith with all pages inline. Dashboard shows "Key Metric 1..5" / "Rs. 0" placeholder.
- Navigation shows raw translation keys jammed together with no spacing/icons.
- Header shows app name twice + two Login buttons + "English" button + "Switch language: English" button (duplicates).
- No Sign up / Forgot password / Reset password screens. No logout, no user menu, no showroom switcher.
- No logo, no illustrations, no icons beyond lucide (which is installed but unused).
- i18n (`web/src/i18n.ts`) only has a small `en`/`ur` translation set — missing all module strings.
- No RTL handling, no Urdu font loading, no `dir="rtl"` switching.
- No design-system components (`web/src/components/ui/` only has `layout.ts`).
- No TanStack Query usage beyond the provider; all data fetching is raw `fetch` in `LoginPage`.
- `vite.config.ts` proxies `/api` to `http://localhost:3000` — correct.
- PWA plugin configured but icons (`pwa-192x192.png`, `pwa-512x512.png`, `masked-icon.svg`) do not exist in `public/`.

---

## 5. Seed data — CONFIRMED

`backend/prisma/seed.ts` creates:
- 1 showroom ("Car Mall Peshawar"), 4 users (owner/manager/salesman/accountant, all `password123`), ~28 cars, 3 leads.
- Missing: second showroom, 40 cars, 25 leads, 15 sales, 10 purchases, 8 installment plans, tokens, cheques, expenses, staff, brokers, notifications.
- `prisma:seed` runs `tsx prisma/seed.ts` — but `seed.ts` is at `prisma/seed.ts`, while `prisma:seed` script is `prisma db seed` (looks for `prisma/seed.ts` by convention — OK).

`seed-admin.ts` creates one admin user from env vars.

---

## Summary of fixes to apply

| # | Area | Fix |
|---|------|-----|
| 1 | Tailwind | Create `tailwind.config.js`, `postcss.config.js`, rewrite `index.css`, delete `App.css`, fix `index.html` title |
| 2 | Workspaces | Remove `mobile` from root `package.json` workspaces |
| 3 | Dependencies | Delete all `node_modules` + `package-lock.json`, `npm install` at root (React 18.3.1, TS 5.x pinned) |
| 4 | Scripts | Replace `install:all` with `npm install` |
| 5 | .gitignore | Remove `/backend/prisma/migrations/` line; allow `.vscode/settings.json` and `.vscode/extensions.json` |
| 6 | Backend | Add missing libs; add `/auth/refresh`, `/auth/logout`, forgot/reset; DB connectivity check with friendly message |
| 7 | Backend modules | Build controllers/routes/services for all spec modules (inventory, leads, sales, purchases, installments, payments, cheques, expenses, documents, staff, brokers, reports, notifications, audit log, sync) |
| 8 | Frontend | Design system, app shell, auth pages, all module screens, i18n complete, RTL, PWA icons, offline sync |
| 9 | Seed | Rich demo data: 2 showrooms, 40 cars, 25 leads, 15 sales, 10 purchases, 8 installments, etc. |
| 10 | Tests | Vitest + supertest for auth, RBAC, sales/profit, installments, sync |
| 11 | README | Exact Windows commands, demo logins, troubleshooting |
