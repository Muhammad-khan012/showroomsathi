import { Router } from 'express';
import { listEmployees, createEmployee, getAttendance } from '../controllers/staff.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();
router.use(authenticate);
router.get('/employees', listEmployees);
router.post('/employees', createEmployee);
router.get('/attendance', getAttendance);

export default router;
