import { Router } from 'express';
import { listInstallmentPlans, getInstallmentPlan, createInstallmentPlan, markInstallmentPaid, getOverdueInstallments } from '../controllers/installment.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();
router.use(authenticate);
router.get('/overdue', getOverdueInstallments);
router.get('/', listInstallmentPlans);
router.get('/:id', getInstallmentPlan);
router.post('/', createInstallmentPlan);
router.post('/:id/pay', markInstallmentPaid);

export default router;
