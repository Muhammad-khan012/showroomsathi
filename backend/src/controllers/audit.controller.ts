import { Request, Response } from 'express';
import { prisma } from '../utils/prisma';

export async function listAuditLogs(req: Request, res: Response) {
  const showroomId = (req as any).user?.showroomId;
  const userId = (req as any).user?.userId;
  const role = (req as any).user?.role;

  if (!showroomId) return res.status(400).json({ error: 'Showroom ID required' });
  if (role !== 'OWNER') return res.status(403).json({ error: 'Owner access required' });

  const { page = '1', limit = '20', entity } = req.query;
  const pageNum = parseInt(page as string, 10);
  const limitNum = parseInt(limit as string, 10);

  const where: any = { showroomId };
  if (entity) where.entity = entity;

  const [logs, total] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      skip: (pageNum - 1) * limitNum,
      take: limitNum,
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { name: true, email: true } } },
    }),
    prisma.auditLog.count({ where }),
  ]);

  res.json({ auditLogs: logs, pagination: { total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) } });
}
