import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../utils/prisma';

const purchaseSchema = z.object({
  carId: z.string(),
  customerId: z.string(),
  brokerId: z.string().optional(),
  price: z.number().positive(),
  date: z.string().optional().transform((v) => v ? new Date(v) : undefined),
  notes: z.string().optional(),
  createdById: z.string().optional(),
});

export async function listPurchases(req: Request, res: Response) {
  const showroomId = (req as any).user?.showroomId;
  if (!showroomId) return res.status(400).json({ error: 'Showroom ID required' });

  const { page = '1', limit = '10' } = req.query;
  const pageNum = parseInt(page as string, 10);
  const limitNum = parseInt(limit as string, 10);

  const [purchases, total] = await Promise.all([
    prisma.purchase.findMany({
      where: { showroomId, deletedAt: null },
      skip: (pageNum - 1) * limitNum,
      take: limitNum,
      orderBy: { date: 'desc' },
      include: { car: true, customer: true, broker: true, createdBy: { select: { name: true } } },
    }),
    prisma.purchase.count({ where: { showroomId, deletedAt: null } }),
  ]);

  res.json({ purchases, pagination: { total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) } });
}

export async function getPurchase(req: Request, res: Response) {
  const { id } = req.params;
  const showroomId = (req as any).user?.showroomId;
  const purchase = await prisma.purchase.findFirst({
    where: { id, showroomId, deletedAt: null },
    include: { car: true, customer: true, broker: true, createdBy: true },
  });
  if (!purchase) return res.status(404).json({ error: 'Purchase not found' });
  res.json({ purchase });
}

export async function createPurchase(req: Request, res: Response) {
  try {
    const showroomId = (req as any).user?.showroomId;
    if (!showroomId) return res.status(400).json({ error: 'Showroom ID required' });
    const data = purchaseSchema.parse(req.body);

    const purchase = await prisma.purchase.create({
      data: {
        carId: data.carId,
        customerId: data.customerId,
        brokerId: data.brokerId,
        price: data.price,
        date: data.date,
        notes: data.notes,
        createdById: data.createdById ?? (req as any).user?.userId ?? '',
        showroomId: showroomId,
      } as any,
    });

    await prisma.car.update({ where: { id: data.carId }, data: { status: 'IN_STOCK' } });

    res.status(201).json({ purchase });
  } catch (err) {
    if (err instanceof z.ZodError) return res.status(400).json({ error: err.errors });
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function deletePurchase(req: Request, res: Response) {
  const { id } = req.params;
  await prisma.purchase.update({ where: { id }, data: { deletedAt: new Date() } });
  res.json({ message: 'Purchase deleted' });
}
