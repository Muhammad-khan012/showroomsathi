import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../utils/prisma';

const chequeSchema = z.object({
  chequeNo: z.string().min(1),
  bankName: z.string().min(1),
  accountNo: z.string().optional(),
  amount: z.number().positive(),
  chequeDate: z.string().transform((v) => new Date(v)),
  status: z.enum(['PENDING', 'CLEARED', 'BOUNCED']).optional(),
  notes: z.string().optional(),
});

export async function listCheques(req: Request, res: Response) {
  const showroomId = (req as any).user?.showroomId;
  if (!showroomId) return res.status(400).json({ error: 'Showroom ID required' });

  const { page = '1', limit = '10', status } = req.query;
  const pageNum = parseInt(page as string, 10);
  const limitNum = parseInt(limit as string, 10);

  const where: any = { showroomId, deletedAt: null };
  if (status) where.status = status;

  const [cheques, total] = await Promise.all([
    prisma.cheque.findMany({
      where,
      skip: (pageNum - 1) * limitNum,
      take: limitNum,
      orderBy: { chequeDate: 'desc' },
    }),
    prisma.cheque.count({ where }),
  ]);

  res.json({ cheques, pagination: { total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) } });
}

export async function createCheque(req: Request, res: Response) {
  try {
    const showroomId = (req as any).user?.showroomId;
    if (!showroomId) return res.status(400).json({ error: 'Showroom ID required' });
    const data = chequeSchema.parse(req.body);

    const cheque = await prisma.cheque.create({
      data: { ...data, showroomId },
    });

    res.status(201).json({ cheque });
  } catch (err) {
    if (err instanceof z.ZodError) return res.status(400).json({ error: err.errors });
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function clearCheque(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const cheque = await prisma.cheque.update({
      where: { id },
      data: { status, clearedDate: status === 'CLEARED' ? new Date() : null },
    });

    res.json({ cheque });
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
}
