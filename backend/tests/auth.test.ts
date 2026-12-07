import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import supertest from 'supertest';
import { prisma } from '../src/utils/prisma';
import app from '../src/index';

const request = supertest(app);

const testUser = {
  email: 'auth_test_unique@showroomsathi.pk',
  password: 'Showroom@2026!',
  name: 'Auth Test User',
};

describe('Auth', () => {
  beforeAll(async () => {
    await prisma.user.deleteMany({ where: { email: testUser.email } });
  });

  afterAll(async () => {
    await prisma.user.deleteMany({ where: { email: testUser.email } });
  });

  it('registers a new user', async () => {
    const res = await request.post('/api/v1/auth/register').send(testUser);
    expect(res.status).toBe(201);
    expect(res.body.user.email).toBe(testUser.email);
  });

  it('rejects duplicate registration', async () => {
    const res = await request.post('/api/v1/auth/register').send(testUser);
    expect(res.status).toBe(409);
  });

  it('logs in with correct password', async () => {
    const res = await request
      .post('/api/v1/auth/login')
      .send({ email: testUser.email, password: testUser.password });
    expect(res.status).toBe(200);
    expect(res.body.accessToken).toBeDefined();
    expect(res.body.refreshToken).toBeDefined();
    expect(res.body.user.role).toBeDefined();
  });

  it('rejects wrong password', async () => {
    const res = await request
      .post('/api/v1/auth/login')
      .send({ email: testUser.email, password: 'wrongpassword' });
    expect(res.status).toBe(401);
  });

  it('gets /auth/me with token', async () => {
    const loginRes = await request
      .post('/api/v1/auth/login')
      .send({ email: testUser.email, password: testUser.password });
    const token = loginRes.body.accessToken;
    const res = await request.get('/api/v1/auth/me').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe(testUser.email);
  });

  it('refreshes token', async () => {
    const loginRes = await request
      .post('/api/v1/auth/login')
      .send({ email: testUser.email, password: testUser.password });
    const res = await request
      .post('/api/v1/auth/refresh')
      .send({ refreshToken: loginRes.body.refreshToken });
    expect(res.status).toBe(200);
    expect(res.body.accessToken).toBeDefined();
  });

  it('logs out', async () => {
    const res = await request.post('/api/v1/auth/logout');
    expect(res.status).toBe(200);
  });
});
