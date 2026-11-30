import { Router } from 'express';
import { getSalesReport, getProfitReport, getStockAgingReport } from '../controllers/report.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();
router.use(authenticate);
router.get('/sales', getSalesReport);
router.get('/profit', getProfitReport);
router.get('/stock-aging', getStockAgingReport);

export default router;
