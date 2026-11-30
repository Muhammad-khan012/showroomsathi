import { Router } from 'express';
import { listNotifications, markNotificationRead, getUnreadCount } from '../controllers/notification.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();
router.use(authenticate);
router.get('/', listNotifications);
router.post('/:id/read', markNotificationRead);
router.get('/unread-count', getUnreadCount);

export default router;
