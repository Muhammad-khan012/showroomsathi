import express from 'express';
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
import brokerRoutes from './broker.routes';
import reportRoutes from './report.routes';
import notificationRoutes from './notification.routes';
import auditRoutes from './audit.routes';
import syncRoutes from './sync.routes';
import customerRoutes from './customer.routes';

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/showrooms', showroomRoutes);
router.use('/cars', carRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/leads', leadRoutes);
router.use('/sales', saleRoutes);
router.use('/purchases', purchaseRoutes);
router.use('/installments', installmentRoutes);
router.use('/payments', paymentRoutes);
router.use('/cheques', chequeRoutes);
router.use('/expenses', expenseRoutes);
router.use('/staff', staffRoutes);
router.use('/brokers', brokerRoutes);
router.use('/reports', reportRoutes);
router.use('/notifications', notificationRoutes);
router.use('/audit', auditRoutes);
router.use('/sync', syncRoutes);
router.use('/customers', customerRoutes);

// Health check
router.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

export default router;
