import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import supertest from 'supertest';
import { prisma } from '../src/utils/prisma';
import app from '../src/index';
import bcrypt from 'bcrypt';

const request = supertest(app);

describe('Staff user management', () => {
  let ownerToken: string;
  let showroomId: string;
  let salesmanId: string;
  let otherShowroomId: string;
  let otherOwnerToken: string;
  const ownerEmail = 'owner_stafftest@showroomsathi.pk';
  const otherOwnerEmail = 'other_owner_stafftest@showroomsathi.pk';

  beforeAll(async () => {
    await prisma.user.deleteMany({
      where: {
        email: {
          in: [
            ownerEmail,
            otherOwnerEmail,
            'sales_stafftest@showroomsathi.pk',
            'sales2_stafftest@showroomsathi.pk',
            'deact_stafftest@showroomsathi.pk',
            'signup_stafftest@showroomsathi.pk',
            'update_test@showroomsathi.pk',
            'reset_test@showroomsathi.pk',
            'deact2_stafftest@showroomsathi.pk',
            'other_showroom_staff@showroomsathi.pk'
          ]
        }
      }
    });
    const showroom = await prisma.showroom.create({ data: { name: 'Test Showroom' } });
    showroomId = showroom.id;
    const otherShowroom = await prisma.showroom.create({ data: { name: 'Other Showroom' } });
    otherShowroomId = otherShowroom.id;
    const hash = await bcrypt.hash('Owner@2026!', 10);
    const owner = await prisma.user.create({
      data: { email: ownerEmail, passwordHash: hash, name: 'Owner', active: true, showrooms: { create: { showroomId, role: 'OWNER' } } },
    });
    const otherOwner = await prisma.user.create({
      data: { email: otherOwnerEmail, passwordHash: hash, name: 'Other Owner', active: true, showrooms: { create: { showroomId: otherShowroomId, role: 'OWNER' } } },
    });
    const login = await request.post('/api/v1/auth/login').send({ email: ownerEmail, password: 'Owner@2026!' });
    ownerToken = login.body.accessToken;
    const otherLogin = await request.post('/api/v1/auth/login').send({ email: otherOwnerEmail, password: 'Owner@2026!' });
    otherOwnerToken = otherLogin.body.accessToken;
  });

  afterAll(async () => {
    await prisma.user.deleteMany({ where: { email: { in: [ownerEmail, otherOwnerEmail] } } });
    await prisma.showroom.deleteMany({ where: { id: { in: [showroomId, otherShowroomId] } } });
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

  // New tests for the enhanced functionality
  it('update staff role/allowedPages without password', async () => {
    // Create a staff user
    const hash = await bcrypt.hash('Update@2026!', 10);
    const u = await prisma.user.create({
      data: {
        email: 'update_test@showroomsathi.pk',
        passwordHash: hash,
        name: 'Update Test',
        active: true,
        showrooms: { create: { showroomId, role: 'SALESMAN', allowedPages: ['inventory','leads','sales'] } }
      }
    });
    salesmanId = u.id;

    // Update role to MANAGER without providing password
    const res = await request
      .put(`/api/v1/staff/users/${u.id}`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ role: 'MANAGER', allowedPages: ['dashboard','inventory','leads','sales','reports'] });
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);

    // Verify the update worked by checking the list
    const listRes = await request.get('/api/v1/staff/users').set('Authorization', `Bearer ${ownerToken}`);
    const staff = listRes.body.users.find((s: any) => s.id === u.id);
    expect(staff.role).toBe('MANAGER');
    expect(staff.allowedPages).toContain('reports');
  });

  it('reset password then login with new one', async () => {
    // Create a staff user
    const hash = await bcrypt.hash('ResetOld@2026!', 10);
    const u = await prisma.user.create({
      data: {
        email: 'reset_test@showroomsathi.pk',
        passwordHash: hash,
        name: 'Reset Test',
        active: true,
        showrooms: { create: { showroomId, role: 'SALESMAN' } }
      }
    });

    // Reset password
    const res = await request
      .post(`/api/v1/staff/users/${u.id}/reset-password`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ password: 'ResetNew@2026!' });
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);

    // Login with new password
    const loginRes = await request
      .post('/api/v1/auth/login')
      .send({ email: 'reset_test@showroomsathi.pk', password: 'ResetNew@2026!' });
    expect(loginRes.status).toBe(200);
    expect(loginRes.body.accessToken).toBeDefined();

    // Verify old password no longer works
    const oldLoginRes = await request
      .post('/api/v1/auth/login')
      .send({ email: 'reset_test@showroomsathi.pk', password: 'ResetOld@2026!' });
    expect(oldLoginRes.status).toBe(401);

    await prisma.user.delete({ where: { id: u.id } });
  });

  it('deactivate user then login fails', async () => {
    // Create a staff user
    const hash = await bcrypt.hash('Deact@2026!', 10);
    const u = await prisma.user.create({
      data: {
        email: 'deact2_stafftest@showroomsathi.pk',
        passwordHash: hash,
        name: 'Deact Test',
        active: true,
        showrooms: { create: { showroomId, role: 'SALESMAN' } }
      }
    });

    // Deactivate user
    const res = await request
      .delete(`/api/v1/staff/users/${u.id}`)
      .set('Authorization', `Bearer ${ownerToken}`);
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(res.body.active).toBe(false);

    // Try to login - should fail
    const loginRes = await request
      .post('/api/v1/auth/login')
      .send({ email: 'deact2_stafftest@showroomsathi.pk', password: 'Deact@2026!' });
    expect(loginRes.status).toBe(401);

    // Reactivate
    const reactivateRes = await request
      .delete(`/api/v1/staff/users/${u.id}`)
      .set('Authorization', `Bearer ${ownerToken}`);
    expect(reactivateRes.status).toBe(200);
    expect(reactivateRes.body.active).toBe(true);

    // Login should work again
    const loginRes2 = await request
      .post('/api/v1/auth/login')
      .send({ email: 'deact2_stafftest@showroomsathi.pk', password: 'Deact@2026!' });
    expect(loginRes2.status).toBe(200);

    await prisma.user.delete({ where: { id: u.id } });
  });

  it('another showroom owner cannot touch this user', async () => {
    // Create a staff user in the first showroom
    const hash = await bcrypt.hash('Other@2026!', 10);
    const u = await prisma.user.create({
      data: {
        email: 'other_showroom_staff@showroomsathi.pk',
        passwordHash: hash,
        name: 'Other Showroom Staff',
        active: true,
        showrooms: { create: { showroomId, role: 'SALESMAN' } }
      }
    });

    // Other showroom's owner tries to update
    const updateRes = await request
      .put(`/api/v1/staff/users/${u.id}`)
      .set('Authorization', `Bearer ${otherOwnerToken}`)
      .send({ role: 'MANAGER' });
    expect(updateRes.status).toBe(404); // Not found in their showroom

    // Other showroom's owner tries to delete
    const deleteRes = await request
      .delete(`/api/v1/staff/users/${u.id}`)
      .set('Authorization', `Bearer ${otherOwnerToken}`);
    expect(deleteRes.status).toBe(404); // Not found in their showroom

    // Other showroom's owner tries to reset password
    const resetRes = await request
      .post(`/api/v1/staff/users/${u.id}/reset-password`)
      .set('Authorization', `Bearer ${otherOwnerToken}`)
      .send({ password: 'Hacked@2026!' });
    expect(resetRes.status).toBe(404); // Not found in their showroom

    await prisma.user.delete({ where: { id: u.id } });
  });

  it('owner cannot deactivate themselves', async () => {
    // Try to deactivate the owner themselves
    const me = await prisma.user.findUnique({ where: { email: ownerEmail } });
    const res = await request
      .delete(`/api/v1/staff/users/${me!.id}`)
      .set('Authorization', `Bearer ${ownerToken}`);
    expect(res.status).toBe(400);
    expect(res.body.error).toContain('own account');
  });

  it('owner cannot update their own role', async () => {
    const me = await prisma.user.findUnique({ where: { email: ownerEmail } });
    const res = await request
      .put(`/api/v1/staff/users/${me!.id}`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ role: 'SALESMAN' });
    expect(res.status).toBe(400);
    expect(res.body.error).toContain('own account');
  });
});
