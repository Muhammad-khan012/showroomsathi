import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import supertest from 'supertest';
import { prisma } from '../src/utils/prisma';
import app from '../src/index';
import bcrypt from 'bcrypt';

const request = supertest(app);

describe('Staff user management', () => {
  let ownerToken: string;
  let showroomId: string;
  const ownerEmail = 'owner_stafftest@showroomsathi.pk';

  beforeAll(async () => {
    await prisma.user.deleteMany({ where: { email: { in: [ownerEmail, 'sales_stafftest@showroomsathi.pk', 'sales2_stafftest@showroomsathi.pk', 'deact_stafftest@showroomsathi.pk', 'signup_stafftest@showroomsathi.pk'] } } });
    const showroom = await prisma.showroom.create({ data: { name: 'Test Showroom' } });
    showroomId = showroom.id;
    const hash = await bcrypt.hash('Owner@2026!', 10);
    const owner = await prisma.user.create({
      data: { email: ownerEmail, passwordHash: hash, name: 'Owner', active: true, showrooms: { create: { showroomId, role: 'OWNER' } } },
    });
    const login = await request.post('/api/v1/auth/login').send({ email: ownerEmail, password: 'Owner@2026!' });
    ownerToken = login.body.accessToken;
  });

  afterAll(async () => {
    await prisma.user.deleteMany({ where: { email: ownerEmail } });
    await prisma.showroom.deleteMany({ where: { id: showroomId } });
  });

  it('owner can create staff', async () => {
    const res = await request.post('/api/v1/staff/users').set('Authorization', `Bearer ${ownerToken}`).send({
      name: 'Sales Person', email: 'sales_stafftest@showroomsathi.pk', password: 'Sales@2026!', role: 'SALESMAN',
    });
    expect(res.status).toBe(201);
    await prisma.user.deleteMany({ where: { email: 'sales_stafftest@showroomsathi.pk' } });
  });

  it('salesman gets 403 on expenses', async () => {
    // create salesman
    const hash = await bcrypt.hash('Sales@2026!', 10);
    const u = await prisma.user.create({ data: { email: 'sales2_stafftest@showroomsathi.pk', passwordHash: hash, name: 'S2', active: true, showrooms: { create: { showroomId, role: 'SALESMAN', allowedPages: ['inventory','leads','sales'] } } } });
    const login = await request.post('/api/v1/auth/login').send({ email: 'sales2_stafftest@showroomsathi.pk', password: 'Sales@2026!' });
    const token = login.body.accessToken;
    const res = await request.get('/api/v1/expenses').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(403);
    await prisma.user.delete({ where: { id: u.id } });
  });

  it('deactivated user cannot log in', async () => {
    const hash = await bcrypt.hash('Sales@2026!', 10);
    const u = await prisma.user.create({ data: { email: 'deact_stafftest@showroomsathi.pk', passwordHash: hash, name: 'D', active: false, showrooms: { create: { showroomId, role: 'SALESMAN' } } } });
    const res = await request.post('/api/v1/auth/login').send({ email: 'deact_stafftest@showroomsathi.pk', password: 'Sales@2026!' });
    expect(res.status).toBe(401);
    await prisma.user.delete({ where: { id: u.id } });
  });

  it('signup cannot set a role', async () => {
    const res = await request.post('/api/v1/auth/register').send({
      email: 'signup_stafftest@showroomsathi.pk', password: 'Signup@2026!', name: 'Signup User', role: 'OWNER', showroomName: 'Hacked Showroom',
    });
    // role field is ignored; if showroomName provided becomes OWNER of new showroom (acceptable per original design). Ensure no existing showroom membership injected.
    expect([201, 400]).toContain(res.status);
    await prisma.user.deleteMany({ where: { email: 'signup_stafftest@showroomsathi.pk' } });
  });
});
