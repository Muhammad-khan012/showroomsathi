import { Request, Response } from 'express';
import { prisma } from '../utils/prisma';

export async function listNotifications(req: Request, res: Response) {
  const showroomId = (req as any).user?.showroomId;
  const userId = (req as any).user?.userId;
  if (!showroomId) return res.status(400).json({ error: 'Showroom ID required' });

  const { unreadOnly } = req.query;
  const where: any = { showroomId };
  if (unreadOnly === 'true') where.read = false;
  if (userId) where.OR = [{ userId }, { userId: null }];

  const notifications = await prisma.notification.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    take: 50,
  });

  res.json({ notifications });
}

export async function markNotificationRead(req: Request, res: Response) {
  const { id } = req.params;
  const notification = await prisma.notification.update({
    where: { id },
    data: { read: true },
  });
  res.json({ notification });
}

export async function getUnreadCount(req: Request, res: Response) {
  const showroomId = (req as any).user?.showroomId;
  const userId = (req as any).user?.userId;
  if (!showroomId) return res.status(400).json({ error: 'Showroom ID required' });

  const count = await prisma.notification.count({
    where: { showroomId, read: false, OR: [{ userId }, { userId: null }] },
  });

  res.json({ unreadCount: count });
}
