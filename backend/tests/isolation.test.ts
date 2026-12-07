import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import supertest from 'supertest';
import { prisma } from '../src/utils/prisma';
import app from '../src/index';

const request = supertest(app);

describe('Cross-showroom isolation', () => {
  let userAToken: string;
  let userBToken: string;
  let userAShowroomId: string;
  let userBShowroomId: string;
  let carId: string;
  let leadId: string;
  let customerId: string;
  let saleId: string;
  let purchaseId: string;

  beforeAll(async () => {
    // Clean up existing test data in dependency order
    const existingUsers = await prisma.user.findMany({ where: { email: { in: ['iso_a@test.pk', 'iso_b@test.pk'] } } });
    if (existingUsers.length > 0) {
      const userIds = existingUsers.map(u => u.id);
      const userShowrooms = await prisma.userShowroom.findMany({ where: { userId: { in: userIds } } });
      const showroomIds = userShowrooms.map(us => us.showroomId);
      // Delete in dependency order
      await prisma.sale.deleteMany({ where: { showroomId: { in: showroomIds } } });
      await prisma.lead.deleteMany({ where: { showroomId: { in: showroomIds } } });
      await prisma.car.deleteMany({ where: { showroomId: { in: showroomIds } } });
      await prisma.customer.deleteMany({ where: { showroomId: { in: showroomIds } } });
      await prisma.userShowroom.deleteMany({ where: { userId: { in: userIds } } });
      await prisma.showroom.deleteMany({ where: { id: { in: showroomIds } } });
      await prisma.user.deleteMany({ where: { id: { in: userIds } } });
    }

    // Register user A
    const resA = await request.post('/api/v1/auth/register').send({
      email: 'iso_a@test.pk',
      password: 'Showroom@2026!',
      name: 'Isolation User A',
      showroomName: 'Showroom A',
    });
    expect(resA.status).toBe(201);
    userAToken = resA.body.accessToken;
    userAShowroomId = resA.body.user.showroomId;

    // Register user B
    const resB = await request.post('/api/v1/auth/register').send({
      email: 'iso_b@test.pk',
      password: 'Showroom@2026!',
      name: 'Isolation User B',
      showroomName: 'Showroom B',
    });
    expect(resB.status).toBe(201);
    userBToken = resB.body.accessToken;
    userBShowroomId = resB.body.user.showroomId;

    expect(userAShowroomId).not.toBe(userBShowroomId);

    // User A creates a customer
    const custRes = await request
      .post('/api/v1/customers')
      .set('Authorization', `Bearer ${userAToken}`)
      .send({ name: 'Customer A', phone: '03001234567' });
    expect(custRes.status).toBe(201);
    customerId = custRes.body.customer.id;

    // User A creates a car
    const carRes = await request
      .post('/api/v1/cars')
      .set('Authorization', `Bearer ${userAToken}`)
      .send({ make: 'Toyota', model: 'Corolla', year: 2022, purchasePrice: 5500000, status: 'IN_STOCK' });
    expect(carRes.status).toBe(201);
    carId = carRes.body.car.id;

    // User A creates a lead
    const leadRes = await request
      .post('/api/v1/leads')
      .set('Authorization', `Bearer ${userAToken}`)
      .send({ name: 'Lead A', phone: '03009876543', budget: 5000000 });
    expect(leadRes.status).toBe(201);
    leadId = leadRes.body.lead.id;

    // User A creates a sale
    const saleRes = await request
      .post('/api/v1/sales')
      .set('Authorization', `Bearer ${userAToken}`)
      .send({ carId, customerId, price: 6200000 });
    expect(saleRes.status).toBe(201);
    saleId = saleRes.body.sale.id;

    // User A creates a purchase (needs a car)
    const purchaseRes = await request
      .post('/api/v1/purchases')
      .set('Authorization', `Bearer ${userAToken}`)
      .send({ carId, customerId, price: 5000000 });
    expect(purchaseRes.status).toBe(201);
    purchaseId = purchaseRes.body.purchase.id;
  });

  afterAll(async () => {
    // Clean up in dependency order
    await prisma.sale.deleteMany({ where: { showroom: { users: { some: { user: { email: { in: ['iso_a@test.pk', 'iso_b@test.pk'] } } } } } } });
    await prisma.purchase.deleteMany({ where: { showroom: { users: { some: { user: { email: { in: ['iso_a@test.pk', 'iso_b@test.pk'] } } } } } } });
    await prisma.lead.deleteMany({ where: { showroom: { users: { some: { user: { email: { in: ['iso_a@test.pk', 'iso_b@test.pk'] } } } } } } });
    await prisma.car.deleteMany({ where: { showroom: { users: { some: { user: { email: { in: ['iso_a@test.pk', 'iso_b@test.pk'] } } } } } } });
    await prisma.customer.deleteMany({ where: { showroom: { users: { some: { user: { email: { in: ['iso_a@test.pk', 'iso_b@test.pk'] } } } } } } });
    await prisma.userShowroom.deleteMany({ where: { user: { email: { in: ['iso_a@test.pk', 'iso_b@test.pk'] } } } });
    await prisma.user.deleteMany({ where: { email: { in: ['iso_a@test.pk', 'iso_b@test.pk'] } } });
  });

  it('User B list cars returns 0 of A', async () => {
    const res = await request.get('/api/v1/cars').set('Authorization', `Bearer ${userBToken}`);
    expect(res.status).toBe(200);
    expect(res.body.cars).toHaveLength(0);
  });

  it('User B list leads returns 0 of A', async () => {
    const res = await request.get('/api/v1/leads').set('Authorization', `Bearer ${userBToken}`);
    expect(res.status).toBe(200);
    expect(res.body.leads).toHaveLength(0);
  });

  it('User B list customers returns 0 of A', async () => {
    const res = await request.get('/api/v1/customers').set('Authorization', `Bearer ${userBToken}`);
    expect(res.status).toBe(200);
    expect(res.body.customers).toHaveLength(0);
  });

  it('User B list sales returns 0 of A', async () => {
    const res = await request.get('/api/v1/sales').set('Authorization', `Bearer ${userBToken}`);
    expect(res.status).toBe(200);
    expect(res.body.sales).toHaveLength(0);
  });

  it('User B list purchases returns 0 of A', async () => {
    const res = await request.get('/api/v1/purchases').set('Authorization', `Bearer ${userBToken}`);
    expect(res.status).toBe(200);
    expect(res.body.purchases).toHaveLength(0);
  });

  it('User B GET car by id returns 404', async () => {
    const res = await request.get(`/api/v1/cars/${carId}`).set('Authorization', `Bearer ${userBToken}`);
    expect(res.status).toBe(404);
  });

  it('User B GET lead by id returns 404', async () => {
    const res = await request.get(`/api/v1/leads/${leadId}`).set('Authorization', `Bearer ${userBToken}`);
    expect(res.status).toBe(404);
  });

  it('User B GET customer by id returns 404', async () => {
    const res = await request.get(`/api/v1/customers/${customerId}`).set('Authorization', `Bearer ${userBToken}`);
    expect(res.status).toBe(404);
  });

  it('User B GET sale by id returns 404', async () => {
    const res = await request.get(`/api/v1/sales/${saleId}`).set('Authorization', `Bearer ${userBToken}`);
    expect(res.status).toBe(404);
  });

  it('User B GET purchase by id returns 404', async () => {
    const res = await request.get(`/api/v1/purchases/${purchaseId}`).set('Authorization', `Bearer ${userBToken}`);
    expect(res.status).toBe(404);
  });

  it('User B PATCH car returns 404', async () => {
    const res = await request.put(`/api/v1/cars/${carId}`).set('Authorization', `Bearer ${userBToken}`).send({ color: 'Red' });
    expect(res.status).toBe(404);
  });

  it('User B PATCH lead returns 404', async () => {
    const res = await request.put(`/api/v1/leads/${leadId}`).set('Authorization', `Bearer ${userBToken}`).send({ notes: 'hacked' });
    expect(res.status).toBe(404);
  });

  it('User B PATCH customer returns 404', async () => {
    const res = await request.put(`/api/v1/customers/${customerId}`).set('Authorization', `Bearer ${userBToken}`).send({ name: 'Hacked' });
    expect(res.status).toBe(404);
  });

  it('User B DELETE car returns 404', async () => {
    const res = await request.delete(`/api/v1/cars/${carId}`).set('Authorization', `Bearer ${userBToken}`);
    expect(res.status).toBe(404);
  });

  it('User B DELETE lead returns 404', async () => {
    const res = await request.delete(`/api/v1/leads/${leadId}`).set('Authorization', `Bearer ${userBToken}`);
    expect(res.status).toBe(404);
  });

  it('User B DELETE customer returns 404', async () => {
    const res = await request.delete(`/api/v1/customers/${customerId}`).set('Authorization', `Bearer ${userBToken}`);
    expect(res.status).toBe(404);
  });

  it('User B dashboard shows 0 cars', async () => {
    const res = await request.get('/api/v1/dashboard').set('Authorization', `Bearer ${userBToken}`);
    expect(res.status).toBe(200);
    expect(res.body.stats.totalCarsInStock).toBe(0);
  });

  it('User B reports show 0 revenue', async () => {
    const res = await request.get('/api/v1/reports/sales').set('Authorization', `Bearer ${userBToken}`);
    expect(res.status).toBe(200);
    expect(res.body.totalRevenue).toBe(0);
  });

  it('User B search returns 0 results', async () => {
    const res = await request.get('/api/v1/cars?search=Toyota').set('Authorization', `Bearer ${userBToken}`);
    expect(res.status).toBe(200);
    expect(res.body.cars).toHaveLength(0);
  });
});
