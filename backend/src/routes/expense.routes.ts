import { Router } from 'express';
import { listExpenses, createExpense } from '../controllers/expense.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();
router.use(authenticate);
router.get('/', listExpenses);
router.post('/', createExpense);

export default router;
