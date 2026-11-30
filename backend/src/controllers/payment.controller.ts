import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../utils/prisma';

const paymentSchema = z.object({
  type: z.enum(['INCOME', 'EXPENSE']),
  method: z.enum(['CASH', 'BANK_TRANSFER', 'CHEQUE', 'JAZZCASH', 'EASYPAISA', 'PAY_ORDER', 'DEMAND_DRAFT']),
  amount: z.number().positive(),
  saleId: z.string().optional(),
  purchaseId: z.string().optional(),
  installmentId: z.string().optional(),
  customerId: z.string().optional(),
  notes: z.string().optional(),
}).refine((data) => {
  const refs = [data.saleId, data.purchaseId, data.installmentId].filter(Boolean);
  return refs.length === 1; // exactly one reference
}, {
  message: 'Exactly one of saleId, purchaseId, or installmentId must be provided',
  path: ['saleId'],
});

export async function listPayments(req: Request, res: Response) {
  const showroomId = (req as any).user?.showroomId;
  if (!showroomId) return res.status(400).json({ error: 'Showroom ID required' });

  const { page = '1', limit = '10', type } = req.query;
  const pageNum = parseInt(page as string, 10);
  const limitNum = parseInt(limit as string, 10);

  const where: any = { showroomId, deletedAt: null };
  if (type) where.type = type;

  const [payments, total] = await Promise.all([
    prisma.payment.findMany({
      where,
      skip: (pageNum - 1) * limitNum,
      take: limitNum,
      orderBy: { date: 'desc' },
      include: { customer: true, cheque: true },
    }),
    prisma.payment.count({ where }),
  ]);

  res.json({ payments, pagination: { total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) } });
}

export async function createPayment(req: Request, res: Response) {
  try {
    const showroomId = (req as any).user?.showroomId;
    if (!showroomId) return res.status(400).json({ error: 'Showroom ID required' });
    const data = paymentSchema.parse(req.body);
    const userId = (req as any).user?.userId;

    const payment = await prisma.payment.create({
      data: {
        showroomId,
        type: data.type,
        method: data.method,
        amount: data.amount,
        saleId: data.saleId,
        purchaseId: data.purchaseId,
        installmentId: data.installmentId,
        customerId: data.customerId,
        notes: data.notes,
        createdById: userId ?? '',
      },
    });

    res.status(201).json({ payment });
  } catch (err) {
    if (err instanceof z.ZodError) return res.status(400).json({ error: err.errors });
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function getLedger(req: Request, res: Response) {
  const showroomId = (req as any).user?.showroomId;
  if (!showroomId) return res.status(400).json({ error: 'Showroom ID required' });

  const { customerId, page = '1', limit = '20' } = req.query;
  const pageNum = parseInt(page as string, 10);
  const limitNum = parseInt(limit as string, 10);

  const where: any = { showroomId, deletedAt: null };
  if (customerId) where.customerId = customerId;

  const [entries, total] = await Promise.all([
    prisma.ledgerEntry.findMany({
      where,
      skip: (pageNum - 1) * limitNum,
      take: limitNum,
      orderBy: { date: 'desc' },
      include: { customer: true },
    }),
    prisma.ledgerEntry.count({ where }),
  ]);

  res.json({ ledgerEntries: entries, pagination: { total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) } });
}
