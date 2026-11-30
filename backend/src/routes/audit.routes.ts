import { Router } from 'express';
import { listAuditLogs } from '../controllers/audit.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();
router.use(authenticate);
router.get('/', authorize(['OWNER']), listAuditLogs);

export default router;
