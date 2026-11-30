import { Router } from 'express';
import { listPayments, createPayment, getLedger } from '../controllers/payment.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();
router.use(authenticate);
router.get('/', listPayments);
router.post('/', createPayment);
router.get('/ledger', getLedger);

export default router;
