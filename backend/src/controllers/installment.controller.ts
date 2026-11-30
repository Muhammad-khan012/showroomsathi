import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../utils/prisma';

const installmentPlanSchema = z.object({
  saleId: z.string(),
  customerId: z.string(),
  downPayment: z.number().nonnegative(),
  totalAmount: z.number().positive(),
  months: z.number().int().min(1).max(60),
  markupPercent: z.number().nonnegative().optional(),
  startDate: z.string().transform((v) => new Date(v)),
});

export async function listInstallmentPlans(req: Request, res: Response) {
  const showroomId = (req as any).user?.showroomId;
  if (!showroomId) return res.status(400).json({ error: 'Showroom ID required' });

  const { page = '1', limit = '10' } = req.query;
  const pageNum = parseInt(page as string, 10);
  const limitNum = parseInt(limit as string, 10);

  const [plans, total] = await Promise.all([
    prisma.installmentPlan.findMany({
      where: { showroomId, deletedAt: null },
      skip: (pageNum - 1) * limitNum,
      take: limitNum,
      orderBy: { createdAt: 'desc' },
      include: { customer: true, installments: true },
    }),
    prisma.installmentPlan.count({ where: { showroomId, deletedAt: null } }),
  ]);

  res.json({ installmentPlans: plans, pagination: { total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) } });
}

export async function getInstallmentPlan(req: Request, res: Response) {
  const { id } = req.params;
  const plan = await prisma.installmentPlan.findUnique({
    where: { id },
    include: { customer: true, installments: { orderBy: { installmentNo: 'asc' } }, sale: true },
  });
  if (!plan || plan.deletedAt) return res.status(404).json({ error: 'Installment plan not found' });
  res.json({ installmentPlan: plan });
}

export async function createInstallmentPlan(req: Request, res: Response) {
  try {
    const showroomId = (req as any).user?.showroomId;
    if (!showroomId) return res.status(400).json({ error: 'Showroom ID required' });
    const data = installmentPlanSchema.parse(req.body);

    const monthlyAmount = Math.round(((data.totalAmount - data.downPayment) * (1 + (data.markupPercent || 0) / 100)) / data.months);
    const startDate = data.startDate;

    const plan = await prisma.installmentPlan.create({
      data: {
        showroomId,
        saleId: data.saleId,
        customerId: data.customerId,
        downPayment: data.downPayment,
        totalAmount: data.totalAmount,
        months: data.months,
        markupPercent: data.markupPercent,
        monthlyAmount,
        startDate,
        installments: {
          create: Array.from({ length: data.months }, (_, i) => ({
            installmentNo: i + 1,
            dueDate: new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate() + (i + 1) * 30),
            amount: monthlyAmount,
            status: 'PENDING',
          })),
        },
      },
      include: { installments: true },
    });

    res.status(201).json({ installmentPlan: plan });
  } catch (err) {
    if (err instanceof z.ZodError) return res.status(400).json({ error: err.errors });
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function markInstallmentPaid(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const { paidAmount, penalty } = req.body;

    const installment = await prisma.installment.update({
      where: { id },
      data: {
        paidAmount,
        status: 'PAID',
        paidAt: new Date(),
        penalty: penalty || 0,
      },
    });

    res.json({ installment });
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function getOverdueInstallments(req: Request, res: Response) {
  const showroomId = (req as any).user?.showroomId;
  const now = new Date();

  const overdue = await prisma.installment.findMany({
    where: {
      plan: { showroomId },
      status: 'PENDING',
      dueDate: { lt: now },
    },
    include: { plan: { include: { customer: true } } },
  });

  res.json({ overdueInstallments: overdue });
}
