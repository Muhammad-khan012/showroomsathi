import { Router } from 'express';
import { listPurchases, getPurchase, createPurchase, deletePurchase } from '../controllers/purchase.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();
router.use(authenticate);
router.get('/', listPurchases);
router.get('/:id', getPurchase);
router.post('/', createPurchase);
router.delete('/:id', deletePurchase);

export default router;
