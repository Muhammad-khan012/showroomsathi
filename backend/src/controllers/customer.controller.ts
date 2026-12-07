import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../utils/prisma';

const customerSchema = z.object({
  name: z.string().min(1),
  phone: z.string().min(1),
  cnic: z.string().optional(),
  address: z.string().optional(),
  type: z.enum(['BUYER', 'SELLER', 'BROKER', 'BOTH']).default('BUYER'),
});

export async function listCustomers(req: Request, res: Response) {
  const showroomId = (req as any).user?.showroomId;
  if (!showroomId) return res.status(400).json({ error: 'Showroom ID required' });

  const { search, type, page = '1', limit = '50' } = req.query;
  const pageNum = parseInt(page as string, 10);
  const limitNum = parseInt(limit as string, 10);
  const skip = (pageNum - 1) * limitNum;

  const where: any = { showroomId, deletedAt: null };
  if (type) where.type = type;
  if (search) {
    where.OR = [
      { name: { contains: search as string } },
      { phone: { contains: search as string } },
      { cnic: { contains: search as string } },
    ];
  }

  const [customers, total] = await Promise.all([
    prisma.customer.findMany({
      where,
      skip,
      take: limitNum,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.customer.count({ where }),
  ]);

  res.json({ customers, pagination: { total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) } });
}

export async function getCustomer(req: Request, res: Response) {
  const { id } = req.params;
  const showroomId = (req as any).user?.showroomId;
  const customer = await prisma.customer.findFirst({
    where: { id, showroomId, deletedAt: null },
    include: {
      purchases: true,
      sales: true,
      ledgerEntries: true,
      Payment: true,
      brokerPurchases: true,
      brokerCommissions: true,
      InstallmentPlan: true,
    },
  });
  if (!customer) return res.status(404).json({ error: 'Customer not found' });
  res.json({ customer });
}

export async function createCustomer(req: Request, res: Response) {
  try {
    const showroomId = (req as any).user?.showroomId;
    if (!showroomId) return res.status(400).json({ error: 'Showroom ID required' });
    const data = customerSchema.parse(req.body);

    const customer = await prisma.customer.create({
      data: {
        ...data,
        showroomId,
      },
    });

    res.status(201).json({ customer });
  } catch (err) {
    if (err instanceof z.ZodError) return res.status(400).json({ error: err.errors });
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function updateCustomer(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const showroomId = (req as any).user?.showroomId;
    if (!showroomId) return res.status(400).json({ error: 'Showroom ID required' });
    const existing = await prisma.customer.findFirst({ where: { id, showroomId, deletedAt: null } });
    if (!existing) return res.status(404).json({ error: 'Customer not found' });

    const data = customerSchema.partial().parse(req.body);
    const customer = await prisma.customer.update({ where: { id }, data });
    res.json({ customer });
  } catch (err) {
    if (err instanceof z.ZodError) return res.status(400).json({ error: err.errors });
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function deleteCustomer(req: Request, res: Response) {
  const { id } = req.params;
  const showroomId = (req as any).user?.showroomId;
  if (!showroomId) return res.status(400).json({ error: 'Showroom ID required' });
  const existing = await prisma.customer.findFirst({ where: { id, showroomId, deletedAt: null } });
  if (!existing) return res.status(404).json({ error: 'Customer not found' });
  await prisma.customer.update({ where: { id }, data: { deletedAt: new Date() } });
  res.json({ message: 'Customer deleted' });
}