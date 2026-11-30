import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../utils/prisma';

const brokerSchema = z.object({
  name: z.string().min(1),
  phone: z.string().min(1),
  cnic: z.string().optional(),
  commissionRate: z.number().nonnegative().optional(),
});

export async function listBrokers(req: Request, res: Response) {
  const showroomId = (req as any).user?.showroomId;
  if (!showroomId) return res.status(400).json({ error: 'Showroom ID required' });

  const brokers = await prisma.customer.findMany({
    where: { showroomId, type: 'BROKER', deletedAt: null },
    orderBy: { createdAt: 'desc' },
  });

  res.json({ brokers });
}

export async function createBroker(req: Request, res: Response) {
  try {
    const showroomId = (req as any).user?.showroomId;
    if (!showroomId) return res.status(400).json({ error: 'Showroom ID required' });
    const data = brokerSchema.parse(req.body);

    const broker = await prisma.customer.create({
      data: { ...data, showroomId, type: 'BROKER' },
    });

    res.status(201).json({ broker });
  } catch (err) {
    if (err instanceof z.ZodError) return res.status(400).json({ error: err.errors });
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function listBrokerCommissions(req: Request, res: Response) {
  const showroomId = (req as any).user?.showroomId;
  if (!showroomId) return res.status(400).json({ error: 'Showroom ID required' });

  const commissions = await prisma.brokerCommission.findMany({
    where: { purchase: { showroomId } },
    include: { broker: true, purchase: true },
    orderBy: { createdAt: 'desc' },
  });

  res.json({ commissions });
}
