import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { listStaffUsers, createStaffUser, updateStaffUser, resetStaffPassword } from '../controllers/staffUsers.controller';

const router = Router();
router.use(authenticate);
router.get('/users', authorize(['OWNER']), listStaffUsers);
router.post('/users', authorize(['OWNER']), createStaffUser);
router.put('/users/:id', authorize(['OWNER']), updateStaffUser);
router.post('/users/:id/reset-password', authorize(['OWNER']), resetStaffPassword);
export default router;
