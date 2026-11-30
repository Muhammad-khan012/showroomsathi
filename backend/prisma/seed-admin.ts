import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding first admin user...');

  const adminEmail = process.env.ADMIN_EMAIL || 'admin@showroomsathi.pk';
  const adminName = process.env.ADMIN_NAME || 'Showroom Admin';
  const adminPassword = process.env.ADMIN_PASSWORD || 'SecurePassword123!';
  const showroomName = process.env.ADMIN_SHOWROOM_NAME || 'Main Showroom';

  const hashedPassword = await bcrypt.hash(adminPassword, 10);

  // Create or update admin user
  const adminUser = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      name: adminName,
      passwordHash: hashedPassword,
      active: true,
    },
    create: {
      email: adminEmail,
      name: adminName,
      passwordHash: hashedPassword,
      active: true,
    },
  });

  // Create default showroom if not exists
  const showroom = await prisma.showroom.upsert({
    where: { id: 'default-showroom' },
    update: {},
    create: {
      id: 'default-showroom',
      name: showroomName,
      address: 'Main Road, City',
      phone: '0300-0000000',
      ntn: '1234567-8',
      invoiceFooter: 'Thank you for your business!',
    },
  });

  // Link admin as OWNER of the showroom
  await prisma.userShowroom.upsert({
    where: {
      userId_showroomId: {
        userId: adminUser.id,
        showroomId: showroom.id,
      },
    },
    update: {},
    create: {
      userId: adminUser.id,
      showroomId: showroom.id,
      role: 'OWNER',
    },
  });

  console.log(`✅ Admin user seeded: ${adminEmail}`);
  console.log(`✅ Showroom created: ${showroom.name}`);
}

main()
  .catch((e) => {
    console.error('Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
