import { Request, Response } from 'express';
import { prisma } from '../utils/prisma';

export async function getSalesReport(req: Request, res: Response) {
  const showroomId = (req as any).user?.showroomId;
  if (!showroomId) return res.status(400).json({ error: 'Showroom ID required' });

  const { startDate, endDate } = req.query;
  const where: any = { showroomId, deletedAt: null };
  if (startDate) where.date = { gte: new Date(startDate as string) };
  if (endDate) where.date = { ...where.date, lte: new Date(endDate as string) };

  const sales = await prisma.sale.findMany({
    where,
    include: { car: true, customer: true },
    orderBy: { date: 'desc' },
  });

  const totalRevenue = sales.reduce((sum, s) => sum + Number(s.price), 0);
  const totalDiscount = sales.reduce((sum, s) => sum + Number(s.discount), 0);

  res.json({
    reportType: 'sales',
    period: { startDate, endDate },
    totalSales: sales.length,
    totalRevenue,
    totalDiscount,
    netRevenue: totalRevenue - totalDiscount,
    sales,
  });
}

export async function getProfitReport(req: Request, res: Response) {
  const showroomId = (req as any).user?.showroomId;
  if (!showroomId) return res.status(400).json({ error: 'Showroom ID required' });

  const { startDate, endDate } = req.query;
  const where: any = { showroomId, deletedAt: null };
  if (startDate) where.date = { gte: new Date(startDate as string) };
  if (endDate) where.date = { ...where.date, lte: new Date(endDate as string) };

  const [sales, purchases] = await Promise.all([
    prisma.sale.findMany({ where, include: { car: true } }),
    prisma.purchase.findMany({ where, include: { car: true } }),
  ]);

  const revenue = sales.reduce((sum, s) => sum + Number(s.price), 0);
  const cost = purchases.reduce((sum, p) => sum + Number(p.price), 0);

  res.json({
    reportType: 'profit',
    period: { startDate, endDate },
    totalSales: sales.length,
    totalPurchases: purchases.length,
    revenue,
    cost,
    profit: revenue - cost,
  });
}

export async function getStockAgingReport(req: Request, res: Response) {
  const showroomId = (req as any).user?.showroomId;
  if (!showroomId) return res.status(400).json({ error: 'Showroom ID required' });

  const now = new Date();
  const cars = await prisma.car.findMany({
    where: { showroomId, status: 'IN_STOCK', deletedAt: null },
  });

  const aging = cars.map((car) => {
    const days = Math.floor((now.getTime() - new Date(car.stockAddedAt).getTime()) / (1000 * 60 * 60 * 24));
    let category = '0-30 days';
    if (days > 90) category = '90+ days';
    else if (days > 60) category = '61-90 days';
    else if (days > 30) category = '31-60 days';

    return { carId: car.id, make: car.make, model: car.model, daysInStock: days, category, purchasePrice: car.purchasePrice };
  });

  res.json({ stockAging: aging, totalInStock: cars.length });
}
