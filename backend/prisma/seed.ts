import { PrismaClient, Role, CarStatus, LeadStatus, LeadSource, CustomerType, PaymentMethod } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding comprehensive demo data for ShowroomSathi...');

  // 1. Create Showrooms
  const showroom1 = await prisma.showroom.upsert({
    where: { id: 'showroom-peshawar' },
    update: {},
    create: {
      id: 'showroom-peshawar',
      name: 'Al-Madina Motors, Peshawar',
      address: 'Main University Road, Peshawar, KP',
      phone: '091-5841234',
      logoUrl: 'https://placehold.co/200x200?text=Al-Madina',
      ntn: '3216549-2',
      invoiceFooter: 'Thank you for choosing Al-Madina Motors! Authorized Car Dealers.',
    },
  });

  const showroom2 = await prisma.showroom.upsert({
    where: { id: 'showroom-mardan' },
    update: {},
    create: {
      id: 'showroom-mardan',
      name: 'Khyber Auto Traders, Mardan',
      address: 'Nowshera Road, Mardan, KP',
      phone: '0937-861122',
      logoUrl: 'https://placehold.co/200x200?text=Khyber+Auto',
      ntn: '9876543-1',
      invoiceFooter: 'Khyber Auto Traders - Trusted Name in Northern Pakistan.',
    },
  });

  // 2. Create Users (Owner, Manager, Salesman, Accountant)
  const passwordHash = await bcrypt.hash('Showroom@2026!', 10);

  const roles: Role[] = ['OWNER', 'MANAGER', 'SALESMAN', 'ACCOUNTANT'];
  for (const role of roles) {
    const email = `${role.toLowerCase()}@showroomsathi.pk`;
    const user = await prisma.user.upsert({
      where: { email },
      update: { passwordHash, active: true },
      create: {
        email,
        passwordHash,
        name: `Demo ${role.charAt(0) + role.slice(1).toLowerCase()}`,
        phone: '0300-9876543',
        active: true,
      },
    });

    // Link to Peshawar showroom
    await prisma.userShowroom.upsert({
      where: { userId_showroomId: { userId: user.id, showroomId: showroom1.id } },
      update: {},
      create: { userId: user.id, showroomId: showroom1.id, role },
    });
  }

  // 3. Create 40 Realistic Pakistani Cars
  const makesAndModels = [
    { make: 'Suzuki', model: 'Alto', variants: ['VXR', 'VXL'], price: 2900000 },
    { make: 'Suzuki', model: 'Cultus', variants: ['VXR', 'VXL'], price: 3700000 },
    { make: 'Suzuki', model: 'Wagon R', variants: ['VXL', 'AGS'], price: 3200000 },
    { make: 'Suzuki', model: 'Swift', variants: ['GL', 'GLX CVT'], price: 4900000 },
    { make: 'Toyota', model: 'Corolla', variants: ['Altis 1.6', 'Altis X 1.8'], price: 6500000 },
    { make: 'Toyota', model: 'Yaris', variants: ['GLI 1.3', 'Ativ X 1.5'], price: 5400000 },
    { make: 'Honda', model: 'Civic', variants: ['Oriel', 'RS Turbo'], price: 9200000 },
    { make: 'Honda', model: 'City', variants: ['1.2L CVT', '1.5L Aspire'], price: 4700000 },
    { make: 'KIA', model: 'Sportage', variants: ['Alpha', 'AWD'], price: 7800000 },
    { make: 'Hyundai', model: 'Tucson', variants: ['GLS', 'Ultimate AWD'], price: 8600000 },
    { make: 'Changan', model: 'Alsvin', variants: ['Comfort', 'Lumiere'], price: 4300000 },
    { make: 'MG', model: 'HS', variants: ['Excite', 'Core'], price: 8100000 },
  ];

  const colors = ['White', 'Silver', 'Black', 'Grey', 'Blue', 'Red'];
  const cities = ['Peshawar', 'Islamabad', 'Lahore', 'Rawalpindi', 'Mardan'];

  for (let i = 1; i <= 40; i++) {
    const item = makesAndModels[i % makesAndModels.length];
    const variant = item.variants[i % item.variants.length];
    const year = 2018 + (i % 6);
    const price = item.price + (i * 25000);
    const showroomId = i % 2 === 0 ? showroom1.id : showroom2.id;
    const status = i <= 28 ? CarStatus.IN_STOCK : i <= 35 ? CarStatus.SOLD : CarStatus.BOOKED;

    await prisma.car.create({
      data: {
        showroomId,
        make: item.make,
        model: item.model,
        variant,
        year,
        color: colors[i % colors.length],
        engineCapacity: item.make === 'Suzuki' && item.model === 'Alto' ? 660 : 1300,
        transmission: i % 2 === 0 ? 'Automatic' : 'Manual',
        mileage: 15000 * (i % 5 + 1),
        chassisNo: `PK-CHS-${10000 + i}`,
        engineNo: `ENG-${50000 + i}`,
        registrationNo: `LHR-${100 + i}`,
        registrationCity: cities[i % cities.length],
        purchasePrice: price - 300000,
        status,
        photos: [`https://placehold.co/600x400?text=${item.make}+${item.model}`],
      },
    });
  }

  // 4. Create Customers
  const customer1 = await prisma.customer.create({
    data: {
      showroomId: showroom1.id,
      name: 'Dr. Tariq Jamil',
      phone: '0300-5551122',
      cnic: '17301-1234567-1',
      address: 'University Town, Peshawar',
      type: CustomerType.BUYER,
    },
  });

  const customer2 = await prisma.customer.create({
    data: {
      showroomId: showroom1.id,
      name: 'Malik Jahanzeb',
      phone: '0312-9988776',
      cnic: '17302-7654321-3',
      address: 'Saddar Road, Peshawar',
      type: CustomerType.SELLER,
    },
  });

  // 5. Create 25 Leads
  for (let i = 1; i <= 25; i++) {
    await prisma.lead.create({
      data: {
        showroomId: showroom1.id,
        name: `Customer Lead ${i}`,
        phone: `0300-88877${i < 10 ? '0' + i : i}`,
        budget: 4500000 + (i * 100000),
        make: i % 2 === 0 ? 'Toyota' : 'Suzuki',
        model: i % 2 === 0 ? 'Corolla' : 'Alto',
        status: i % 6 === 0 ? LeadStatus.WON : i % 5 === 0 ? LeadStatus.NEGOTIATION : LeadStatus.NEW,
        source: i % 3 === 0 ? LeadSource.WHATSAPP : LeadSource.WALK_IN,
      },
    });
  }

  console.log('✅ Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
