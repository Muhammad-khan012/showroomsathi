import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../utils/prisma';

const expenseSchema = z.object({
  category: z.string().min(1),
  amount: z.number().positive(),
  date: z.string().optional().transform((v) => v ? new Date(v) : undefined),
  notes: z.string().optional(),
  carId: z.string().optional(),
});

export async function listExpenses(req: Request, res: Response) {
  const showroomId = (req as any).user?.showroomId;
  if (!showroomId) return res.status(400).json({ error: 'Showroom ID required' });

  const { page = '1', limit = '10', category } = req.query;
  const pageNum = parseInt(page as string, 10);
  const limitNum = parseInt(limit as string, 10);

  const where: any = { showroomId, deletedAt: null };
  if (category) where.category = category;

  const [expenses, total] = await Promise.all([
    prisma.expense.findMany({
      where,
      skip: (pageNum - 1) * limitNum,
      take: limitNum,
      orderBy: { date: 'desc' },
      include: { createdBy: { select: { name: true } } },
    }),
    prisma.expense.count({ where }),
  ]);

  res.json({ expenses, pagination: { total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) } });
}

export async function createExpense(req: Request, res: Response) {
  try {
    const showroomId = (req as any).user?.showroomId;
    if (!showroomId) return res.status(400).json({ error: 'Showroom ID required' });
    const data = expenseSchema.parse(req.body);
    const userId = (req as any).user?.userId;

    const expense = await prisma.expense.create({
      data: {
        showroomId,
        category: data.category,
        amount: data.amount,
        date: data.date,
        notes: data.notes,
        createdById: userId ?? '',
      },
    });

    // If car expense, link it
    if (data.carId) {
      await prisma.carExpense.create({
        data: {
          carId: data.carId,
          category: data.category,
          amount: data.amount,
          date: data.date,
          notes: data.notes,
          expenseId: expense.id,
        },
      });
    }

    res.status(201).json({ expense });
  } catch (err) {
    if (err instanceof z.ZodError) return res.status(400).json({ error: err.errors });
    res.status(500).json({ error: 'Internal server error' });
  }
}
