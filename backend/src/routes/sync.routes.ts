import { Router } from 'express';
import { listSyncLogs, processSync, getSyncStatus } from '../controllers/sync.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();
router.use(authenticate);
router.get('/', listSyncLogs);
router.post('/process', processSync);
router.get('/status', getSyncStatus);

export default router;
