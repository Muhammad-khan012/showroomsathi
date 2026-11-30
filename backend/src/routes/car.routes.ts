import { Router } from 'express';
import { listCars, getCar, createCar, updateCar, deleteCar } from '../controllers/car.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/', listCars);
router.get('/:id', getCar);
router.post('/', authorize(['OWNER', 'MANAGER', 'SALESMAN']), createCar);
router.put('/:id', authorize(['OWNER', 'MANAGER', 'SALESMAN']), updateCar);
router.delete('/:id', authorize(['OWNER', 'MANAGER']), deleteCar);

export default router;
