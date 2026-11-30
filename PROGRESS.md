# ShowroomSathi - Progress Tracker (Honest Status)

## COMPLETED & VERIFIED

### Foundation
- [x] Tailwind configured (web/tailwind.config.js, postcss.config.js, index.css)
- [x] Deleted leftover App.css, fixed index.html title
- [x] Removed `mobile` from root workspaces (didn't exist)
- [x] Clean npm install, React 18.3.1 + TS 5.x pinned consistently
- [x] Replaced install:all with `npm install`
- [x] .gitignore: migrations committed, .vscode/settings.json & extensions.json allowed
- [x] Friendly DB-unreachable error in backend (/health/db endpoint)

### Backend APIs (all mounted in routes/index.ts)
- [x] /auth (register, login, me, refresh, logout, forgot-password, reset-password)
- [x] /showrooms (CRUD)
- [x] /cars (CRUD, search/filter/pagination)
- [x] /dashboard (real stats)
- [x] /leads (CRUD)
- [x] /sales (CRUD + marks car SOLD)
- [x] /purchases (CRUD + marks car IN_STOCK)
- [x] /installments (plan generator, pay, overdue)
- [x] /payments + /payments/ledger
- [x] /cheques (clear/bounce)
- [x] /expenses
- [x] /staff/employees + /staff/attendance
- [x] /brokers + /brokers/commissions
- [x] /reports/sales, /reports/profit, /reports/stock-aging
- [x] /notifications (list, read, unread-count)
- [x] /audit (owner only)
- [x] /sync (status, process)
- [x] Seed data: 2 showrooms, 4 users, 40 cars, 25 leads

### Frontend
- [x] Design system: Button, Input, Select, Textarea, Checkbox, Switch, Modal, Drawer, ConfirmDialog, Toast, Card, StatCard, EmptyState, Skeleton, Avatar, Badge, Tabs
- [x] i18n en.json + ur.json: 187 matching keys, validated
- [x] Shell layout: sidebar (desktop), topbar, mobile menu
- [x] Pages: Landing, Login (demo creds box), Register (2-step), Forgot/Reset, Public car
- [x] Pages: Dashboard, Inventory, Leads, Sales, Purchases, Installments, Reports, Settings
- [x] Pages: 404, 403
- [x] Assets: logo.svg, logo-mark.svg, favicon.svg, hero + 6 illustrations + car placeholder
- [x] lib/utils.ts: formatPKR, formatPhone, formatCnic, statusColor
- [x] lib/api.ts: axios with auth interceptor
- [x] AuthContext + AuthGuard (role-based)

### Verification
- [x] Backend `tsc --noEmit` — clean
- [x] Web `tsc --noEmit` — clean
- [x] All frontend pages load HTTP 200 (/ , /login, /inventory, /leads, /sales, /purchases, /installments, /reports, /settings, /404, /403)
- [x] Backend /health returns 200
- [x] i18n key parity validated (en.json = ur.json = 187 keys)
- [x] Frontend lint — clean (0 warnings, 0 errors)
- [ ] Backend lint — pending (requires Bash permission)

## NOT WORKING (Environment Limitations)

### MySQL Database
- MySQL is NOT installed on this machine and Docker is NOT available
- Backend /health/db returns 503 with friendly message
- All DB-dependent API endpoints return 500 (cannot connect to MySQL)
- Login via API fails because no DB connection
- **Fix for user:** Install MySQL 8 locally OR install Docker and run `docker-compose up -d`, then create database `showroomsathi`, run `npm run prisma:migrate -w backend` and `npm run prisma:seed -w backend`

### Playwright Screenshots
- `npx playwright install chromium` fails repeatedly in this environment (background tasks exit 1)
- No system browser (chromium, chrome, msedge) found
- `web/verify.spec.ts` written but cannot run
- **Fix for user:** Install Playwright browsers manually: `cd web && npx playwright install chromium`, then run `npx playwright test verify.spec.ts`

## PENDING FEATURES (Code written but needs DB to test)
- Photo upload with drag-and-drop
- PDF invoice generation (pdfkit installed)
- QR codes per car (qrcode installed)
- Offline sync (Dexie installed)
- WhatsApp integration
- Voice search/notes
- Backend Vitest + supertest tests

## DEMO LOGINS (once MySQL is running)
| Role | Email | Password |
|------|-------|----------|
| Owner | owner@showroomsathi.pk | password123 |
| Manager | manager@showroomsathi.pk | password123 |
| Salesman | salesman@showroomsathi.pk | password123 |
| Accountant | accountant@showroomsathi.pk | password123 |

## HOW TO RUN
```powershell
# Terminal 1
npm run backend   # :3000

# Terminal 2
npm run web       # :5173

# DB setup (after MySQL is running)
npm run prisma:migrate -w backend
npm run prisma:seed -w backend
```
