import { PrismaClient } from '@prisma/client';
import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import net from 'net';

const prisma = new PrismaClient();

async function checkPort(port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.once('error', () => resolve(true)); // Port is in use
    server.once('listening', () => {
      server.close();
      resolve(false); // Port is free
    });
    server.listen(port);
  });
}

async function runDoctor() {
  console.log('\n🏥 ShowroomSathi Doctor - System Health Check\n');
  const results: any[] = [];

  // 1. Node.js Version
  const nodeVersion = process.version;
  const nodeMajor = parseInt(nodeVersion.slice(1).split('.')[0]);
  results.push({
    Check: 'Node.js Version',
    Status: nodeMajor >= 18 ? 'PASS' : 'FAIL',
    Message: `${nodeVersion} (Required: >=18)`,
    Fix: 'Install Node.js 18+',
  });

  // 2. .env Presence
  const backendEnvPath = path.join(process.cwd(), 'backend', '.env');
  const envExists = fs.existsSync(backendEnvPath);
  results.push({
    Check: 'Backend .env',
    Status: envExists ? 'PASS' : 'FAIL',
    Message: envExists ? 'Present' : 'Missing',
    Fix: 'cp backend/.env.example backend/.env',
  });

  // 3. DB Connectivity
  let dbConnected = false;
  try {
    await prisma.$connect();
    await prisma.$queryRaw`SELECT 1`;
    dbConnected = true;
    results.push({
      Check: 'DB Connectivity',
      Status: 'PASS',
      Message: 'Connected to MySQL',
      Fix: '-',
    });
  } catch (err) {
    results.push({
      Check: 'DB Connectivity',
      Status: 'FAIL',
      Message: 'Cannot reach MySQL',
      Fix: 'Start MySQL (XAMPP/Docker)',
    });
  }

  // 4. Seed Data
  if (dbConnected) {
    try {
      const userCount = await prisma.user.count();
      const carCount = await prisma.car.count();
      results.push({
        Check: 'Seed Data',
        Status: userCount > 0 && carCount > 0 ? 'PASS' : 'FAIL',
        Message: `${userCount} users, ${carCount} cars`,
        Fix: 'npm run prisma:seed -w backend',
      });
    } catch (err) {
      results.push({
        Check: 'Seed Data',
        Status: 'FAIL',
        Message: 'Error querying DB',
        Fix: 'npm run prisma:migrate -w backend',
      });
    }
  }

  // 5. Ports
  const backendPort = 3000;
  const webPort = 5173;
  const backendPortInUse = await checkPort(backendPort);
  const webPortInUse = await checkPort(webPort);

  results.push({
    Check: 'Backend Port (3000)',
    Status: backendPortInUse ? 'IN USE' : 'PASS',
    Message: backendPortInUse ? 'Already running' : 'Free',
    Fix: '-',
  });

  results.push({
    Check: 'Web Port (5173)',
    Status: webPortInUse ? 'IN USE' : 'PASS',
    Message: webPortInUse ? 'Already running' : 'Free',
    Fix: '-',
  });

  // Print Table
  console.table(results);

  const allPass = results.every((r) => r.Status === 'PASS' || r.Status === 'IN USE');
  if (allPass) {
    console.log('\n✅ System is healthy! You can run "npm run backend" and "npm run web".\n');
  } else {
    console.log('\n❌ System has issues. Please follow the "Fix" suggestions above.\n');
    process.exit(1);
  }
}

runDoctor()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
