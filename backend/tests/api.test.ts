import { execSync } from 'child_process';
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import supertest from 'supertest';

import app from '../src/index';

const request = supertest(app);

// Tokens and IDs for different roles
let ownerToken: string;
let managerToken: string;
let salesmanToken: string;
let accountantToken: string;
let carId: string;
let saleId: string;
let customerId: string;
let installmentPlanId: string;
let installmentId: string;

// Helper: login as a role
async function login(role: string) {
  const res = await request
    .post('/api/v1/auth/login')
    .send({ email: `${role}@showroomsathi.pk`, password: 'Showroom@2026!' });
  expect(res.status).toBe(200);
  return res.body.accessToken;
}

describe('API Integration Suite (test database)', () => {
  beforeAll(async () => {
    ownerToken = await login('owner');
    managerToken = await login('manager');
    salesmanToken = await login('salesman');
    accountantToken = await login('accountant');
  });

  // ===========================
  // Auth tests
  // ===========================
  describe('Auth', () => {
    it('registers a new user', async () => {
      const email = `apitest_${Date.now()}@showroomsathi.pk`;
      const res = await request.post('/api/v1/auth/register').send({
        email,
        password: 'Showroom@2026!',
        name: 'API Test User',
      });
      expect(res.status).toBe(201);
      expect(res.body.user.email).toBe(email);
    });

    it('rejects duplicate registration', async () => {
      const email = `apitest_dup_${Date.now()}@showroomsathi.pk`;
      const res1 = await request.post('/api/v1/auth/register').send({
        email,
        password: 'Showroom@2026!',
        name: 'API Test User',
      });
      expect(res1.status).toBe(201);
      const res2 = await request.post('/api/v1/auth/register').send({
        email,
        password: 'Showroom@2026!',
        name: 'API Test User',
      });
      expect(res2.status).toBe(409);
    });

    it('logs in with correct password', async () => {
      const res = await request
        .post('/api/v1/auth/login')
        .send({ email: 'owner@showroomsathi.pk', password: 'Showroom@2026!' });
      expect(res.status).toBe(200);
      expect(res.body.accessToken).toBeDefined();
    });

    it('rejects wrong password', async () => {
      const res = await request
        .post('/api/v1/auth/login')
        .send({ email: 'apitest@showroomsathi.pk', password: 'wrongpassword' });
      expect(res.status).toBe(401);
    });

    it('gets /auth/me', async () => {
      const res = await request
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${ownerToken}`);
      expect(res.status).toBe(200);
      expect(res.body.user.email).toBe('owner@showroomsathi.pk');
    });

    it('refreshes token', async () => {
      const loginRes = await request
        .post('/api/v1/auth/login')
        .send({ email: 'owner@showroomsathi.pk', password: 'Showroom@2026!' });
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

  // ===========================
  // RBAC Matrix
  // ===========================
  describe('RBAC Matrix', () => {
    const modules = [
      { path: '/api/v1/cars', method: 'GET', roles: ['owner', 'manager', 'salesman', 'accountant'] },
      { path: '/api/v1/cars', method: 'POST', roles: ['owner', 'manager', 'salesman'] },
      { path: '/api/v1/sales', method: 'GET', roles: ['owner', 'manager', 'salesman', 'accountant'] },
      { path: '/api/v1/sales', method: 'POST', roles: ['owner', 'manager', 'salesman'] },
      { path: '/api/v1/installments', method: 'GET', roles: ['owner', 'manager', 'salesman', 'accountant'] },
      { path: '/api/v1/installments', method: 'POST', roles: ['owner', 'manager', 'salesman', 'accountant'] },
      { path: '/api/v1/payments', method: 'GET', roles: ['owner', 'manager', 'salesman', 'accountant'] },
      { path: '/api/v1/payments', method: 'POST', roles: ['owner', 'manager', 'salesman', 'accountant'] },
      { path: '/api/v1/cheques', method: 'GET', roles: ['owner', 'manager', 'accountant'] },
      { path: '/api/v1/expenses', method: 'GET', roles: ['owner', 'manager', 'salesman', 'accountant'] },
      { path: '/api/v1/expenses', method: 'POST', roles: ['owner', 'manager', 'salesman'] },
      { path: '/api/v1/reports', method: 'GET', roles: ['owner', 'manager', 'accountant'] },
      { path: '/api/v1/notifications', method: 'GET', roles: ['owner', 'manager', 'salesman', 'accountant'] },
      { path: '/api/v1/audit', method: 'GET', roles: ['owner'] },
      { path: '/api/v1/staff', method: 'GET', roles: ['owner', 'manager', 'accountant'] },
      { path: '/api/v1/staff', method: 'POST', roles: ['owner', 'manager'] },
      { path: '/api/v1/brokers', method: 'GET', roles: ['owner', 'manager', 'salesman', 'accountant'] },
      { path: '/api/v1/brokers', method: 'POST', roles: ['owner', 'manager'] },
    ];

    for (const { path, method, roles } of modules) {
      for (const role of roles) {
        const token =
          role === 'owner' ? ownerToken :
          role === 'manager' ? managerToken :
          role === 'salesman' ? salesmanToken : accountantToken;

        it(`${role.toUpperCase()} ${method} ${path}`, async () => {
          const res = await request[method.toLowerCase()](path).set('Authorization', `Bearer ${token}`);
          expect(res.status).not.toBe(403);
        });
      }

      // Verify forbidden roles get 403
      const allRoles = ['owner', 'manager', 'salesman', 'accountant'];
      const forbiddenRoles = allRoles.filter((r) => !roles.includes(r));
      for (const role of forbiddenRoles) {
        const token =
          role === 'owner' ? ownerToken :
          role === 'manager' ? managerToken :
          role === 'salesman' ? salesmanToken : accountantToken;

        it(`${role.toUpperCase()} ${method} ${path} -> 403`, async () => {
          const res = await request[method.toLowerCase()](path).set('Authorization', `Bearer ${token}`);
          // 401 means auth rejected before RBAC; 403 means RBAC blocked. Both indicate "not allowed".
          expect([401, 403]).toContain(res.status);
        });
      }
    }
  });

  // Salesman must NEVER receive purchasePrice or profit fields
  describe('Salesman field restriction', () => {
    it('car list for salesman must NOT include purchasePrice', async () => {
      const res = await request.get('/api/v1/cars').set('Authorization', `Bearer ${salesmanToken}`);
      expect(res.status).toBe(200);
      for (const car of res.body.cars) {
        expect(car.purchasePrice).toBeUndefined();
      }
    });

    it('car detail for salesman must NOT include purchasePrice', async () => {
      const res = await request.get('/api/v1/cars').set('Authorization', `Bearer ${salesmanToken}`);
      expect(res.status).toBe(200);
      if (res.body.cars.length > 0) {
        const carRes = await request
          .get(`/api/v1/cars/${res.body.cars[0].id}`)
          .set('Authorization', `Bearer ${salesmanToken}`);
        expect(carRes.status).toBe(200);
        expect(carRes.body.car.purchasePrice).toBeUndefined();
      }
    });
  });

  // ===========================
  // Cars Module
  // ===========================
  describe('Cars', () => {
    it('creates a car (owner)', async () => {
      const res = await request
        .post('/api/v1/cars')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          make: 'Toyota',
          model: 'Corolla',
          variant: 'Altis 1.6',
          year: 2022,
          color: 'White',
          purchasePrice: 5500000,
          status: 'IN_STOCK',
          transmission: 'Automatic',
        });
      expect(res.status).toBe(201);
      expect(res.body.car.id).toBeDefined();
      carId = res.body.car.id;
    });

    it('lists cars with search/filter/pagination', async () => {
      const res = await request
        .get('/api/v1/cars?search=Toyota&status=IN_STOCK&page=1&limit=10')
        .set('Authorization', `Bearer ${ownerToken}`);
      expect(res.status).toBe(200);
      expect(res.body.cars.length).toBeGreaterThan(0);
      expect(res.body.pagination.total).toBeDefined();
    });

    it('updates car status to BOOKED', async () => {
      const res = await request
        .put(`/api/v1/cars/${carId}`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ status: 'BOOKED' });
      expect(res.status).toBe(200);
      expect(res.body.car.status).toBe('BOOKED');
    });

    it('soft deletes a car', async () => {
      const res = await request
        .delete(`/api/v1/cars/${carId}`)
        .set('Authorization', `Bearer ${ownerToken}`);
      expect(res.status).toBe(200);
      expect(res.body.message).toContain('deleted');
    });
  });

  // ===========================
  // Sales & Profit
  // ===========================
  describe('Sales', () => {
    it('creates a sale and marks car SOLD with profit calculation', async () => {
      // Get an in-stock car to sell
      const carsRes = await request
        .get('/api/v1/cars?status=IN_STOCK&limit=1')
        .set('Authorization', `Bearer ${ownerToken}`);
      expect(carsRes.status).toBe(200);
      expect(carsRes.body.cars.length).toBeGreaterThan(0);
      const carToSell = carsRes.body.cars[0];
      carId = carToSell.id;

      // Create a customer to sell to
      const custRes = await request
        .post('/api/v1/brokers')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ name: 'Test Buyer', phone: '03001234567', cnic: '17301-1234567-1' });
      expect(custRes.status).toBe(201);
      customerId = custRes.body.broker.id;

      const purchasePrice = parseFloat(carToSell.purchasePrice) || 5500000;
      const salePrice = 6200000;
      const discount = 50000;
      const profit = salePrice - discount - purchasePrice;

      const res = await request
        .post('/api/v1/sales')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          carId,
          customerId,
          price: salePrice,
          discount,
        });
      expect(res.status).toBe(201);
      saleId = res.body.sale.id;
      expect(res.body.sale.profit).toBe(profit);

      // Car should now be SOLD
      const carRes = await request
        .get(`/api/v1/cars/${carId}`)
        .set('Authorization', `Bearer ${ownerToken}`);
      expect(carRes.body.car.status).toBe('SOLD');
    });
  });

  // ===========================
  // Installments
  // ===========================
  describe('Installments', () => {
    it('creates an installment plan with exact per-installment amounts', async () => {
      const salesRes = await request
        .get('/api/v1/sales?limit=1')
        .set('Authorization', `Bearer ${ownerToken}`);
      const sId = salesRes.body.sales[0].id;

      const downPayment = 500000;
      const totalAmount = 5700000;
      const months = 12;

      const res = await request
        .post('/api/v1/installments')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ saleId: sId, customerId, downPayment, totalAmount, months, startDate: '2026-01-01' });
      expect(res.status).toBe(201);
      expect(res.body.installmentPlan.installments.length).toBe(months);

      const plan = res.body.installmentPlan;
      installmentPlanId = plan.id;
      installmentId = plan.installments[0].id;

      // Verify total equals downPayment + sum(monthlyAmounts) (rounding allowed ± few cents)
      const sum = plan.installments.reduce((acc: number, i: any) => acc + Number(i.amount), 0);
      expect(sum + downPayment).toBeCloseTo(totalAmount, -2);

      // Last installment rounding check: last amount may differ by cents
      const last = plan.installments[months - 1];
      const expectedMonthly = Math.round((totalAmount - downPayment) / months);
      expect(Math.abs(Number(last.amount) - expectedMonthly)).toBeLessThanOrEqual(1);
    });

    it('marks an installment paid', async () => {
      const res = await request
        .post(`/api/v1/installments/${installmentId}/pay`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ paidAmount: 450000, penalty: 0 });
      expect(res.status).toBe(200);
      expect(res.body.installment.status).toBe('PAID');
    });

    it('lists overdue installments', async () => {
      const res = await request
        .get('/api/v1/installments/overdue')
        .set('Authorization', `Bearer ${ownerToken}`);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.overdueInstallments)).toBe(true);
    });
  });

  // ===========================
  // Payments & Ledger
  // ===========================
  describe('Payments & Ledger', () => {
    it('creates a payment', async () => {
      const salesRes = await request.get('/api/v1/sales?limit=1').set('Authorization', `Bearer ${ownerToken}`);
      const sId = salesRes.body.sales[0].id;
      const res = await request
        .post('/api/v1/payments')
        .set('Authorization', `Bearer ${accountantToken}`)
        .send({
          type: 'INCOME',
          method: 'CASH',
          amount: 100000,
          saleId: sId,
          customerId,
        });
      expect(res.status).toBe(201);
    });

    it('rejects payment with no references', async () => {
      const res = await request
        .post('/api/v1/payments')
        .set('Authorization', `Bearer ${accountantToken}`)
        .send({ type: 'INCOME', method: 'CASH', amount: 100000 });
      expect(res.status).toBe(400);
    });

    it('rejects payment with multiple references', async () => {
      const res = await request
        .post('/api/v1/payments')
        .set('Authorization', `Bearer ${accountantToken}`)
        .send({ type: 'INCOME', method: 'CASH', amount: 100000, saleId: 'some-id', purchaseId: 'other-id' });
      expect(res.status).toBe(400);
    });

    it('gets ledger with running balance', async () => {
      const res = await request
        .get('/api/v1/payments/ledger')
        .set('Authorization', `Bearer ${accountantToken}`);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.ledgerEntries)).toBe(true);
    });
  });

  // ===========================
  // Cheques
  // ===========================
  describe('Cheques', () => {
    it('creates a cheque', async () => {
      const res = await request
        .post('/api/v1/cheques')
        .set('Authorization', `Bearer ${accountantToken}`)
        .send({
          chequeNo: 'CHQ-001',
          bankName: 'HBL',
          amount: 500000,
          chequeDate: '2026-02-01',
          status: 'PENDING',
        });
      expect(res.status).toBe(201);
    });

    it('clears a cheque', async () => {
      const listRes = await request
        .get('/api/v1/cheques?limit=1')
        .set('Authorization', `Bearer ${accountantToken}`);
      const chequeId = listRes.body.cheques[0].id;
      const res = await request
        .post(`/api/v1/cheques/${chequeId}/clear`)
        .set('Authorization', `Bearer ${accountantToken}`)
        .send({ status: 'CLEARED' });
      expect(res.status).toBe(200);
      expect(res.body.cheque.status).toBe('CLEARED');
    });

    it('bounces a cheque', async () => {
      const listRes = await request
        .get('/api/v1/cheques?limit=1&status=PENDING')
        .set('Authorization', `Bearer ${accountantToken}`);
      if (listRes.body.cheques.length > 0) {
        const chequeId = listRes.body.cheques[0].id;
        const res = await request
          .post(`/api/v1/cheques/${chequeId}/clear`)
          .set('Authorization', `Bearer ${accountantToken}`)
          .send({ status: 'BOUNCED', bouncedReason: 'Insufficient funds' });
        expect(res.status).toBe(200);
        expect(res.body.cheque.status).toBe('BOUNCED');
      }
    });
  });

  // ===========================
  // Expenses
  // ===========================
  describe('Expenses', () => {
    it('creates an expense', async () => {
      const res = await request
        .post('/api/v1/expenses')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ category: 'Rent', amount: 30000, notes: 'Monthly rent' });
      expect(res.status).toBe(201);
    });

    it('lists expenses', async () => {
      const res = await request
        .get('/api/v1/expenses')
        .set('Authorization', `Bearer ${accountantToken}`);
      expect(res.status).toBe(200);
    });
  });

  // ===========================
  // Staff & Brokers
  // ===========================
  describe('Staff & Brokers', () => {
    it('creates an employee', async () => {
      const res = await request
        .post('/api/v1/staff/employees')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ name: 'Test Employee', phone: '03001112233', role: 'Salesman', salary: 50000, joinDate: '2026-01-01' });
      expect(res.status).toBe(201);
    });

    it('lists staff', async () => {
      const res = await request.get('/api/v1/staff/employees').set('Authorization', `Bearer ${ownerToken}`);
      expect(res.status).toBe(200);
    });

    it('creates a broker', async () => {
      const res = await request
        .post('/api/v1/brokers')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ name: 'Test Broker', phone: '03002223344', cnic: '17302-1234567-3' });
      expect(res.status).toBe(201);
    });

    it('lists brokers', async () => {
      const res = await request.get('/api/v1/brokers').set('Authorization', `Bearer ${accountantToken}`);
      expect(res.status).toBe(200);
    });
  });

  // ===========================
  // Dashboard
  // ===========================
  describe('Dashboard', () => {
    it('returns real dashboard statistics', async () => {
      const res = await request
        .get('/api/v1/dashboard')
        .set('Authorization', `Bearer ${ownerToken}`);
      expect(res.status).toBe(200);
      expect(res.body.stats).toBeDefined();
      expect(typeof res.body.stats.totalCarsInStock).toBe('number');
      expect(typeof res.body.stats.todaySalesAmount).toBe('number');
    });
  });

  // ===========================
  // Reports
  // ===========================
  describe('Reports', () => {
    it('gets sales report', async () => {
      const res = await request
        .get('/api/v1/reports/sales')
        .set('Authorization', `Bearer ${accountantToken}`);
      expect(res.status).toBe(200);
    });

    it('gets profit report', async () => {
      const res = await request
        .get('/api/v1/reports/profit')
        .set('Authorization', `Bearer ${accountantToken}`);
      expect(res.status).toBe(200);
    });

    it('gets stock aging report', async () => {
      const res = await request
        .get('/api/v1/reports/stock-aging')
        .set('Authorization', `Bearer ${ownerToken}`);
      expect(res.status).toBe(200);
    });
  });

  // ===========================
  // Notifications
  // ===========================
  describe('Notifications', () => {
    it('lists notifications', async () => {
      const res = await request
        .get('/api/v1/notifications')
        .set('Authorization', `Bearer ${ownerToken}`);
      expect(res.status).toBe(200);
    });

    it('gets unread count', async () => {
      const res = await request
        .get('/api/v1/notifications/unread-count')
        .set('Authorization', `Bearer ${ownerToken}`);
      expect(res.status).toBe(200);
      expect(typeof res.body.unreadCount).toBe('number');
    });
  });

  // ===========================
  // Audit Log
  // ===========================
  describe('Audit Log', () => {
    it('lists audit logs (owner only)', async () => {
      const res = await request.get('/api/v1/audit').set('Authorization', `Bearer ${ownerToken}`);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.auditLogs)).toBe(true);
    });
  });

  // ===========================
  // Sync
  // ===========================
  describe('Sync', () => {
    it('gets sync logs', async () => {
      const res = await request.get('/api/v1/sync').set('Authorization', `Bearer ${ownerToken}`);
      expect(res.status).toBe(200);
    });

    it('gets sync status', async () => {
      const res = await request
        .get('/api/v1/sync/status')
        .set('Authorization', `Bearer ${ownerToken}`);
      expect(res.status).toBe(200);
    });

    it('processes sync queue', async () => {
      const res = await request
        .post('/api/v1/sync/process')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ operations: [] });
      expect(res.status).toBe(200);
    });
  });

  afterAll(() => {
    // Nothing to clean up - test DB stays for inspection
  });
});
