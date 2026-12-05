import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../utils/prisma';

const saleSchema = z.object({
  carId: z.string(),
  customerId: z.string(),
  price: z.number().positive(),
  discount: z.number().optional(),
  date: z.string().optional().transform((v) => v ? new Date(v) : undefined),
  notes: z.string().optional(),
  createdById: z.string().optional(),
});

export async function listSales(req: Request, res: Response) {
  const showroomId = (req as any).user?.showroomId;
  if (!showroomId) return res.status(400).json({ error: 'Showroom ID required' });

  const { search, page = '1', limit = '10' } = req.query;
  const pageNum = parseInt(page as string, 10);
  const limitNum = parseInt(limit as string, 10);

  const where: any = { showroomId, deletedAt: null };
  if (search) {
    where.OR = [{ car: { make: { contains: search as string } } }, { customer: { name: { contains: search as string } } }];
  }

  const [sales, total] = await Promise.all([
    prisma.sale.findMany({
      where,
      skip: (pageNum - 1) * limitNum,
      take: limitNum,
      orderBy: { date: 'desc' },
      include: { car: true, customer: true, createdBy: { select: { name: true } } },
    }),
    prisma.sale.count({ where }),
  ]);

  res.json({ sales, pagination: { total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) } });
}

export async function getSale(req: Request, res: Response) {
  const { id } = req.params;
  const showroomId = (req as any).user?.showroomId;
  const sale = await prisma.sale.findFirst({
    where: { id, showroomId, deletedAt: null },
    include: { car: true, customer: true, payments: true },
  });
  if (!sale) return res.status(404).json({ error: 'Sale not found' });
  res.json({ sale });
}

export async function createSale(req: Request, res: Response) {
  try {
    const showroomId = (req as any).user?.showroomId;
    if (!showroomId) return res.status(400).json({ error: 'Showroom ID required' });
    const data = saleSchema.parse(req.body);

    // Get car's purchase price for profit calculation
    const car = await prisma.car.findFirst({ where: { id: data.carId, showroomId, deletedAt: null } });
    if (!car) return res.status(404).json({ error: 'Car not found' });

    const sale = await prisma.sale.create({
      data: {
        carId: data.carId,
        customerId: data.customerId,
        price: data.price,
        discount: data.discount ?? 0,
        date: data.date,
        notes: data.notes,
        createdById: data.createdById ?? (req as any).user?.userId ?? '',
        showroomId: showroomId,
      },
    });

    // Mark car sold
    await prisma.car.update({ where: { id: data.carId }, data: { status: 'SOLD' } });

    // Compute profit: sale price - discount - purchase price - per-car expenses
    const purchasePrice = Number(car.purchasePrice) || 0;
    const salePrice = Number(data.price);
    const discount = Number(data.discount ?? 0);
    const profit = salePrice - discount - purchasePrice;

    res.status(201).json({ sale: { ...sale, profit } });
  } catch (err) {
    if (err instanceof z.ZodError) return res.status(400).json({ error: err.errors });
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function deleteSale(req: Request, res: Response) {
  const { id } = req.params;
  const showroomId = (req as any).user?.showroomId;
  if (!showroomId) return res.status(400).json({ error: 'Showroom ID required' });

  const existing = await prisma.sale.findFirst({ where: { id, showroomId, deletedAt: null } });
  if (!existing) return res.status(404).json({ error: 'Sale not found' });

  await prisma.sale.update({ where: { id }, data: { deletedAt: new Date() } });
  res.json({ message: 'Sale deleted' });
}
