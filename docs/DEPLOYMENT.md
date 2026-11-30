# DEPLOYMENT.md

## Prerequisites
- Node.js (LTS version)
- MySQL 8 database
- Git

## Step 1: Environment Configuration
Create a `.env` file in the `backend/` directory based on `.env.example`:
```bash
NODE_ENV="production"
PORT=3000
DATABASE_URL="mysql://username:password@host:port/database_name"
JWT_SECRET="generate_a_very_long_random_string"
JWT_EXPIRES_IN="7d"
CORS_ORIGIN="https://your-frontend-domain.com"
ADMIN_EMAIL="admin@showroomsathi.pk"
ADMIN_PASSWORD="ChooseAStrongPassword"
```

## Step 2: Database Setup
1. **Initialize Production DB:** Ensure your production database is created.
2. **Run Migrations:**
   ```bash
   cd backend
   npm run prisma:migrate:prod
   ```

## Step 3: Seed Admin User
Run the seed script to create your first owner/admin account:
```bash
npm run prisma:seed:admin
```

## Step 4: Build & Start
1. **Install Dependencies:**
   ```bash
   npm install
   ```
2. **Build Backend:**
   ```bash
   cd backend
   npm run build
   ```
3. **Start Server:**
   ```bash
   npm run start
   ```

## Deployment on Render/Railway
- **Root Directory:** `./`
- **Build Command:** `npm install && npm run build -w backend`
- **Start Command:** `npm run start -w backend`
- **Env Variables:** Set all variables from `.env` in the platform's Dashboard.
