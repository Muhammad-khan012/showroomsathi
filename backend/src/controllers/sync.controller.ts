import { Request, Response } from 'express';
import { prisma } from '../utils/prisma';

export async function listSyncLogs(req: Request, res: Response) {
  const showroomId = (req as any).user?.showroomId;
  if (!showroomId) return res.status(400).json({ error: 'Showroom ID required' });

  const { page = '1', limit = '20', status } = req.query;
  const pageNum = parseInt(page as string, 10);
  const limitNum = parseInt(limit as string, 10);

  const where: any = { showroomId };
  if (status) where.status = status;

  const [logs, total] = await Promise.all([
    prisma.syncLog.findMany({
      where,
      skip: (pageNum - 1) * limitNum,
      take: limitNum,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.syncLog.count({ where }),
  ]);

  res.json({ syncLogs: logs, pagination: { total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) } });
}

export async function processSync(req: Request, res: Response) {
  const showroomId = (req as any).user?.showroomId;
  if (!showroomId) return res.status(400).json({ error: 'Showroom ID required' });

  const { operations } = req.body;
  const results = [];

  for (const op of operations) {
    try {
      const syncLog = await prisma.syncLog.create({
        data: {
          showroomId,
          clientId: op.clientId || 'web',
          operation: op.operation,
          entity: op.entity,
          entityId: op.entityId,
          status: 'PROCESSED',
          processedAt: new Date(),
        },
      });
      results.push({ success: true, entity: op.entity, entityId: op.entityId, syncLogId: syncLog.id });
    } catch (err) {
      results.push({ success: false, entity: op.entity, entityId: op.entityId, error: String(err) });
    }
  }

  res.json({ results });
}

export async function getSyncStatus(req: Request, res: Response) {
  const showroomId = (req as any).user?.showroomId;
  if (!showroomId) return res.status(400).json({ error: 'Showroom ID required' });

  const pending = await prisma.syncLog.count({ where: { showroomId, status: 'PENDING' } });
  const failed = await prisma.syncLog.count({ where: { showroomId, status: 'FAILED' } });
  const processed = await prisma.syncLog.count({ where: { showroomId, status: 'PROCESSED' } });

  res.json({ syncStatus: { pending, failed, processed } });
}
