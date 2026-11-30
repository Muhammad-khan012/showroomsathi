import { Router } from 'express';
import { listBrokers, createBroker, listBrokerCommissions } from '../controllers/broker.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();
router.use(authenticate);
router.get('/', listBrokers);
router.post('/', createBroker);
router.get('/commissions', listBrokerCommissions);

export default router;
