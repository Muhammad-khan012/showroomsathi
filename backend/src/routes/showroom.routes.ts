import { Router } from 'express';
import {
  listShowrooms,
  createShowroom,
  updateShowroom,
} from '../controllers/showroom.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/', listShowrooms);
router.post('/', authorize(['OWNER', 'MANAGER']), createShowroom);
router.put('/:id', authorize(['OWNER', 'MANAGER']), updateShowroom);

export default router;
