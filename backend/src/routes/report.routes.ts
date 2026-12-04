import { Router } from 'express';
import { getSalesReport, getProfitReport, getStockAgingReport, getSummaryReport } from '../controllers/report.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();
router.use(authenticate);
router.get('/sales', getSalesReport);
router.get('/profit', getProfitReport);
router.get('/stock-aging', getStockAgingReport);
router.get('/summary', getSummaryReport);

export default router;
