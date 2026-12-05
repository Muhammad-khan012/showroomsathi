import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../utils/prisma';

const leadSchema = z.object({
  name: z.string().min(1),
  phone: z.string().min(1),
  email: z.string().email().optional(),
  budget: z.number().optional(),
  make: z.string().optional(),
  model: z.string().optional(),
  source: z.enum(['WALK_IN', 'WHATSAPP', 'OLX', 'PAKWHEELS', 'FACEBOOK', 'REFERRAL']).optional(),
  status: z.enum(['NEW', 'CONTACTED', 'TEST_DRIVE', 'NEGOTIATION', 'WON', 'LOST']).optional(),
  notes: z.string().optional(),
  assignedToId: z.string().optional(),
  followUpDate: z.string().optional().transform((v) => v ? new Date(v) : undefined),
});

export async function listLeads(req: Request, res: Response) {
  const showroomId = (req as any).user?.showroomId;
  if (!showroomId) return res.status(400).json({ error: 'Showroom ID required' });

  const { search, status, page = '1', limit = '10' } = req.query;
  const pageNum = parseInt(page as string, 10);
  const limitNum = parseInt(limit as string, 10);
  const skip = (pageNum - 1) * limitNum;

  const where: any = { showroomId, deletedAt: null };
  if (status) where.status = status;
  if (search) {
    where.OR = [
      { name: { contains: search as string } },
      { phone: { contains: search as string } },
      { email: { contains: search as string } },
    ];
  }

  const [leads, total] = await Promise.all([
    prisma.lead.findMany({
      where,
      skip,
      take: limitNum,
      orderBy: { updatedAt: 'desc' },
      include: { assignedTo: { select: { name: true } } },
    }),
    prisma.lead.count({ where }),
  ]);

  res.json({ leads, pagination: { total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) } });
}

export async function getLead(req: Request, res: Response) {
  const { id } = req.params;
  const showroomId = (req as any).user?.showroomId;
  const lead = await prisma.lead.findFirst({
    where: { id, showroomId, deletedAt: null },
    include: { assignedTo: true, matches: { include: { car: true } } },
  });
  if (!lead) return res.status(404).json({ error: 'Lead not found' });
  res.json({ lead });
}

export async function createLead(req: Request, res: Response) {
  try {
    const showroomId = (req as any).user?.showroomId;
    if (!showroomId) return res.status(400).json({ error: 'Showroom ID required' });
    const data = leadSchema.parse(req.body);
    const lead = await prisma.lead.create({
      data: {
        ...data,
        showroomId,
        assignedToId: data.assignedToId ?? (req as any).user?.userId ?? '',
      } as any,
    });
    res.status(201).json({ lead });
  } catch (err) {
    if (err instanceof z.ZodError) return res.status(400).json({ error: err.errors });
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function updateLead(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const showroomId = (req as any).user?.showroomId;
    if (!showroomId) return res.status(400).json({ error: 'Showroom ID required' });
    const existing = await prisma.lead.findFirst({ where: { id, showroomId, deletedAt: null } });
    if (!existing) return res.status(404).json({ error: 'Lead not found' });

    const data = leadSchema.partial().parse(req.body);
    const lead = await prisma.lead.update({ where: { id }, data });
    res.json({ lead });
  } catch (err) {
    if (err instanceof z.ZodError) return res.status(400).json({ error: err.errors });
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function deleteLead(req: Request, res: Response) {
  const { id } = req.params;
  const showroomId = (req as any).user?.showroomId;
  if (!showroomId) return res.status(400).json({ error: 'Showroom ID required' });
  const existing = await prisma.lead.findFirst({ where: { id, showroomId, deletedAt: null } });
  if (!existing) return res.status(404).json({ error: 'Lead not found' });
  await prisma.lead.update({ where: { id }, data: { deletedAt: new Date() } });
  res.json({ message: 'Lead deleted' });
}
