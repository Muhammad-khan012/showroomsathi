# ShowroomSathi

Bilingual (English + Urdu) Car Showroom Management System for Pakistan (Final Year Project).

## Stack
- **Backend:** Node.js, Express, TypeScript, Prisma ORM, MySQL 8, JWT (access + refresh tokens)
- **Web Frontend:** React 18, Vite, Tailwind CSS, TanStack Query, i18next (EN/Urdu RTL), PWA
- **Mobile App:** (planned - Expo, removed from workspaces until implemented)

## Prerequisites
- Node.js LTS (v18+)
- MySQL 8 database (via Docker or local install)
- npm

## Getting Started (Windows)

### 1. Install Dependencies
```powershell
# From the root directory
npm install
```

### 2. Database Setup

**Option A: Docker (recommended)**
```powershell
# From the root directory
docker-compose up -d
```

**Option B: Local MySQL Install**
1. Install MySQL 8 from https://dev.mysql.com/downloads/mysql/
2. Create database: `CREATE DATABASE showroomsathi;`
3. Create a user or use root with password `root`

### 3. Environment Configuration
Create `backend/.env` based on `backend/.env.example`:

```env
DATABASE_URL="mysql://root:root@localhost:3306/showroomsathi"
JWT_SECRET="your_super_secret_key_min_16_chars"
JWT_EXPIRES_IN="7d"
PORT=3000
CORS_ORIGIN="*"
NODE_ENV="development"
```

> ⚠️ **JWT_SECRET must be at least 16 characters** — the app will refuse to start otherwise.

### 4. Run Migrations
```powershell
npm run prisma:migrate -w backend
```

### 5. Seed Demo Data
```powershell
npm run prisma:seed -w backend
```

Demo credentials (printed to console on seed):
| Role | Email | Password |
|------|-------|----------|
| Owner | owner@showroomsathi.pk | Showroom@2026! |
| Manager | manager@showroomsathi.pk | Showroom@2026! |
| Salesman | salesman@showroomsathi.pk | Showroom@2026! |
| Accountant | accountant@showroomsathi.pk | Showroom@2026! |

### 6. Run the App
```powershell
# Terminal 1 - Backend
npm run backend

# Terminal 2 - Web
npm run web
```

- Backend: http://localhost:3000
- Web: http://localhost:5173

## Available Scripts

| Script | Description |
|--------|-------------|
| `npm install` | Install all workspace dependencies |
| `npm run backend` | Start backend dev server (tsx watch) |
| `npm run web` | Start web dev server (Vite) |
| `npm run prisma:migrate -w backend` | Run Prisma migrations |
| `npm run prisma:seed -w backend` | Seed demo data |
| `npm test` | Run backend + web tests |

## Troubleshooting

### MySQL not reachable
The backend will start but log a warning and `/health/db` will return 503.
- **Docker:** `docker-compose up -d` then restart backend
- **Local MySQL:** Ensure MySQL service is running and `DATABASE_URL` is correct in `backend/.env`

### Port in use
- Backend port 3000: change `PORT` in `backend/.env`
- Web port 5173: Vite will suggest an alternative port automatically

### Tailwind not applying
1. Verify `web/tailwind.config.js` exists with content paths `./index.html` and `./src/**/*.{ts,tsx}`
2. Verify `web/postcss.config.js` has `tailwindcss` and `autoprefixer` plugins
3. Verify `web/src/index.css` has `@tailwind base; @tailwind components; @tailwind utilities;`
4. Restart the web dev server after config changes

### TypeScript errors
- Backend and web use TypeScript 5.x and React 18.3.1 (pinned consistently)
- Run `npx tsc --noEmit` in `backend/` and `web/` separately

## Demo Logins (one-click on login page)
Owner / Manager / Salesman / Accountant — all use `Showroom@2026!`.

## Project Structure
```
showroomsathi/
├── backend/          # Express + Prisma + MySQL
├── web/              # React + Vite + Tailwind
├── docs/             # Documentation, screenshots, SDD
├── package.json      # Root workspace config
└── docker-compose.yml # MySQL 8 service
```

## License
ISC
