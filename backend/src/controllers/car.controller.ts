import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../utils/prisma';

const carSchema = z.object({
  make: z.string().min(1),
  model: z.string().min(1),
  variant: z.string().optional(),
  year: z.number().int().min(1950).max(new Date().getFullYear() + 1),
  color: z.string().optional(),
  engineCapacity: z.number().int().optional(),
  fuelType: z.string().optional(),
  transmission: z.string().optional(),
  mileage: z.number().int().optional(),
  chassisNo: z.string().optional(),
  engineNo: z.string().optional(),
  registrationNo: z.string().optional(),
  registrationCity: z.string().optional(),
  registrationType: z.enum(['REGISTERED', 'OPEN_LETTER']).default('REGISTERED'),
  assembly: z.enum(['LOCAL', 'IMPORTED']).default('LOCAL'),
  numberOfOwners: z.number().int().default(1),
  conditionRating: z.number().int().min(1).max(10).default(8),
  notes: z.string().optional(),
  purchasePrice: z.number().positive(),
  sellingPrice: z.number().optional(),
  status: z.enum(['IN_STOCK', 'BOOKED', 'SOLD', 'UNDER_REPAIR', 'CONSIGNMENT']).default('IN_STOCK'),
  photos: z.any().optional(),
  publicPageActive: z.boolean().default(false),
});

export async function listCars(req: Request, res: Response) {
  const showroomId = (req as any).user?.showroomId;
  if (!showroomId) return res.status(400).json({ error: 'Showroom ID required' });

  const { search, status, make, minPrice, maxPrice, page = '1', limit = '10' } = req.query;
  const pageNum = parseInt(page as string, 10);
  const limitNum = parseInt(limit as string, 10);
  const skip = (pageNum - 1) * limitNum;

  const where: any = { showroomId, deletedAt: null };
  if (status) where.status = status;
  if (make) where.make = { contains: make as string };

  // TiDB/MySQL default collation is binary (case-sensitive), so Prisma's
  // `contains` (LIKE) misses "Alto" when searching "alto". Filter in JS
  // with toLowerCase so both casings work.
  const allCars = await prisma.car.findMany({
    where,
    orderBy: { stockAddedAt: 'desc' },
    include: { showroom: { select: { name: true } } },
  });

  const words = String(search || '').toLowerCase().split(' ').filter(Boolean);
  const filtered = words.length
    ? allCars.filter((c: any) =>
        words.every((w) =>
          [c.make, c.model, c.variant, c.year, c.color, c.registrationNo, c.chassisNo]
            .join(' ').toLowerCase().includes(w))
      )
    : allCars;

  const total = filtered.length;
  const cars = filtered.slice(skip, skip + limitNum);

  res.json({
    cars: cars.map((c: any) => {
      const role = (req as any).user?.role;
      if (role === 'SALESMAN') {
        const { purchasePrice, ...rest } = c;
        return rest;
      }
      return c;
    }),
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
    },
  });
}

export async function getCar(req: Request, res: Response) {
  const { id } = req.params;
  const showroomId = (req as any).user?.showroomId;
  const car = await prisma.car.findFirst({
    where: { id, showroomId, deletedAt: null },
    include: {
      showroom: true,
      purchases: { include: { customer: true } },
      sales: { include: { customer: true } },
      inspections: true,
      carExpenses: true,
      documents: true,
      transferTracking: true,
    },
  });

  if (!car) {
    return res.status(404).json({ error: 'Car not found' });
  }

  const role = (req as any).user?.role;
  if (role === 'SALESMAN') {
    const { purchasePrice, ...rest } = car;
    return res.json({ car: rest });
  }

  res.json({ car });
}

export async function createCar(req: Request, res: Response) {
  try {
    const showroomId = (req as any).user?.showroomId;
    if (!showroomId) return res.status(400).json({ error: 'Showroom ID required' });

    const data = carSchema.parse(req.body);

    const car = await prisma.car.create({
      data: {
        showroomId,
        make: data.make,
        model: data.model,
        variant: data.variant,
        year: data.year,
        color: data.color,
        engineCapacity: data.engineCapacity,
        fuelType: data.fuelType,
        transmission: data.transmission,
        mileage: data.mileage,
        chassisNo: data.chassisNo,
        engineNo: data.engineNo,
        registrationNo: data.registrationNo,
        registrationCity: data.registrationCity,
        registrationType: data.registrationType,
        assembly: data.assembly,
        numberOfOwners: data.numberOfOwners,
        conditionRating: data.conditionRating,
        notes: data.notes,
        purchasePrice: data.purchasePrice,
        status: data.status,
        photos: data.photos || [],
        publicPageActive: data.publicPageActive,
      },
    });

    res.status(201).json({ car });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: err.errors });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function updateCar(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const showroomId = (req as any).user?.showroomId;
    if (!showroomId) return res.status(400).json({ error: 'Showroom ID required' });

    const existing = await prisma.car.findFirst({ where: { id, showroomId, deletedAt: null } });
    if (!existing) return res.status(404).json({ error: 'Car not found' });

    const data = carSchema.partial().parse(req.body);

    const car = await prisma.car.update({
      where: { id },
      data,
    });

    res.json({ car });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: err.errors });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function deleteCar(req: Request, res: Response) {
  const { id } = req.params;
  const showroomId = (req as any).user?.showroomId;
  if (!showroomId) return res.status(400).json({ error: 'Showroom ID required' });

  const existing = await prisma.car.findFirst({ where: { id, showroomId, deletedAt: null } });
  if (!existing) return res.status(404).json({ error: 'Car not found' });

  await prisma.car.update({
    where: { id },
    data: { deletedAt: new Date() },
  });
  res.json({ message: 'Car deleted successfully' });
}
