# Database Setup (Windows)

ShowroomSathi requires MySQL 8.

## Option 1: XAMPP (Recommended for local development)
1. Download and install XAMPP from Apache Friends.
2. Open XAMPP Control Panel and start **MySQL**.
3. (Optional) Open **phpMyAdmin** at `http://localhost/phpmyadmin/`.
4. Create a new database named `showroomsathi`.
5. Set `DATABASE_URL="mysql://root:@localhost:3306/showroomsathi"` in `backend/.env`.

## Option 2: Official MySQL Installer
1. Download [MySQL Installer](https://dev.mysql.com/downloads/installer/).
2. Follow installation steps (ensure MySQL Server is included).
3. Create database `showroomsathi` using MySQL Workbench or CLI:
   `CREATE DATABASE showroomsathi;`
4. Set `DATABASE_URL="mysql://root:YOUR_PASSWORD@localhost:3306/showroomsathi"` in `backend/.env`.

## Option 3: Docker (Requires Docker Desktop)
1. Ensure Docker Desktop is running.
2. Run `docker-compose up -d`.
3. Database will be available at `localhost:3306`.
4. Set `DATABASE_URL="mysql://root:root@localhost:3306/showroomsathi"` in `backend/.env`.

---
After database is ready:
1. `npm run prisma:migrate -w backend`
2. `npm run prisma:seed -w backend`
