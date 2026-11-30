import { Request, Response } from 'express';
import { prisma } from '../utils/prisma';

export async function getDashboardStats(req: Request, res: Response) {
  const showroomId = (req as any).user?.showroomId;
  if (!showroomId) return res.status(400).json({ error: 'Showroom ID required' });

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const [
    totalCarsInStock,
    totalStockValue,
    todaySales,
    monthSales,
    pendingInstallmentsCount,
    activeLeadsCount,
    recentSales,
    carsByStatus,
  ] = await Promise.all([
    prisma.car.count({ where: { showroomId, status: 'IN_STOCK', deletedAt: null } }),
    prisma.car.aggregate({
      where: { showroomId, status: 'IN_STOCK', deletedAt: null },
      _sum: { purchasePrice: true },
    }),
    prisma.sale.aggregate({
      where: { showroomId, date: { gte: startOfDay }, deletedAt: null },
      _sum: { price: true },
      _count: true,
    }),
    prisma.sale.aggregate({
      where: { showroomId, date: { gte: startOfMonth }, deletedAt: null },
      _sum: { price: true },
      _count: true,
    }),
    prisma.installment.count({
      where: {
        plan: { showroomId },
        status: 'OVERDUE',
      },
    }),
    prisma.lead.count({
      where: { showroomId, status: { notIn: ['WON', 'LOST'] }, deletedAt: null },
    }),
    prisma.sale.findMany({
      where: { showroomId, deletedAt: null },
      take: 5,
      orderBy: { date: 'desc' },
      include: { car: true, customer: true },
    }),
    prisma.car.groupBy({
      by: ['status'],
      where: { showroomId, deletedAt: null },
      _count: true,
    }),
  ]);

  res.json({
    stats: {
      totalCarsInStock,
      totalStockValue: Number(totalStockValue._sum.purchasePrice || 0),
      todaySalesCount: todaySales._count,
      todaySalesAmount: Number(todaySales._sum.price || 0),
      monthSalesCount: monthSales._count,
      monthSalesAmount: Number(monthSales._sum.price || 0),
      pendingInstallmentsCount,
      activeLeadsCount,
    },
    carsByStatus: carsByStatus.map((g) => ({ status: g.status, count: g._count })),
    recentSales,
  });
}
