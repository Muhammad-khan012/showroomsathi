import express from 'express';
import { checkPageAccess } from '../middleware/pageAccess.middleware';
import { authenticate } from '../middleware/auth.middleware';
import authRoutes from './auth.routes';
import showroomRoutes from './showroom.routes';
import carRoutes from './car.routes';
import dashboardRoutes from './dashboard.routes';
import leadRoutes from './lead.routes';
import saleRoutes from './sale.routes';
import purchaseRoutes from './purchase.routes';
import installmentRoutes from './installment.routes';
import paymentRoutes from './payment.routes';
import chequeRoutes from './cheque.routes';
import expenseRoutes from './expense.routes';
import staffRoutes from './staff.routes';
import staffUsersRoutes from './staffUsers.routes';
import brokerRoutes from './broker.routes';
import reportRoutes from './report.routes';
import notificationRoutes from './notification.routes';
import auditRoutes from './audit.routes';
import syncRoutes from './sync.routes';
import customerRoutes from './customer.routes';

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/showrooms', showroomRoutes);
router.use('/cars', authenticate, checkPageAccess, carRoutes);
router.use('/dashboard', authenticate, checkPageAccess, dashboardRoutes);
router.use('/leads', authenticate, checkPageAccess, leadRoutes);
router.use('/sales', authenticate, checkPageAccess, saleRoutes);
router.use('/purchases', authenticate, checkPageAccess, purchaseRoutes);
router.use('/installments', authenticate, checkPageAccess, installmentRoutes);
router.use('/payments', authenticate, checkPageAccess, paymentRoutes);
router.use('/cheques', authenticate, checkPageAccess, chequeRoutes);
router.use('/expenses', authenticate, checkPageAccess, expenseRoutes);
router.use('/staff', authenticate, checkPageAccess, staffRoutes);
router.use('/staff', authenticate, checkPageAccess, staffUsersRoutes);
router.use('/brokers', authenticate, checkPageAccess, brokerRoutes);
router.use('/reports', authenticate, checkPageAccess, reportRoutes);
router.use('/notifications', authenticate, checkPageAccess, notificationRoutes);
router.use('/audit', authenticate, checkPageAccess, auditRoutes);
router.use('/sync', syncRoutes);
router.use('/customers', customerRoutes);

// Health check
router.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

export default router;
