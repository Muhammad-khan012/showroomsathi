import { Router } from 'express';
import { listCheques, createCheque, clearCheque } from '../controllers/cheque.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();
router.use(authenticate);
router.get('/', listCheques);
router.post('/', createCheque);
router.post('/:id/clear', clearCheque);

export default router;
