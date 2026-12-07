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

  const sales = await prisma.sale.findMany({
    where,
    include: {
      car: {
        include: { carExpenses: true }
      }
    }
  });

  const revenue = sales.reduce((sum, s) => sum + Number(s.price), 0);
  const totalCost = sales.reduce((sum, s) => sum + Number(s.car?.purchasePrice || 0), 0);
  const totalExpenses = sales.reduce((sum, s) => sum + (s.car?.carExpenses.reduce((eSum, e) => eSum + Number(e.amount), 0) || 0), 0);

  const profit = revenue - totalCost - totalExpenses;

  res.json({
    reportType: 'profit',
    period: { startDate, endDate },
    totalSales: sales.length,
    revenue,
    cost: totalCost + totalExpenses,
    profit,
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

export async function getSummaryReport(req: Request, res: Response) {
  const showroomId = (req as any).user?.showroomId;
  if (!showroomId) return res.status(400).json({ error: 'Showroom ID required' });

  const { startDate, endDate } = req.query;
  const where: any = { showroomId, deletedAt: null };
  if (startDate) where.date = { gte: new Date(startDate as string) };
  if (endDate) where.date = { ...where.date, lte: new Date(endDate as string) };

  const sales = await prisma.sale.findMany({ where, include: { car: { include: { carExpenses: true } } } });
  const cars = await prisma.car.findMany({ where: { showroomId, deletedAt: null } });

  const revenue = sales.reduce((sum, s) => sum + Number(s.price), 0);
  const totalCost = sales.reduce((sum, s) => sum + Number(s.car?.purchasePrice || 0), 0);
  const totalExpenses = sales.reduce((sum, s) => sum + (s.car?.carExpenses.reduce((eSum, e) => eSum + Number(e.amount), 0) || 0), 0);
  const profit = revenue - totalCost - totalExpenses;

  // Monthly data for the last 12 months
  const monthlyData = [];
  for (let i = 11; i >= 0; i--) {
    const monthStart = new Date();
    monthStart.setMonth(monthStart.getMonth() - i);
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);

    const monthEnd = new Date(monthStart);
    monthEnd.setMonth(monthEnd.getMonth() + 1);

    const monthSales = sales.filter(s => new Date(s.date) >= monthStart && new Date(s.date) < monthEnd);

    const monthRevenue = monthSales.reduce((sum, s) => sum + Number(s.price), 0);
    const monthCost = monthSales.reduce((sum, s) => sum + Number(s.car?.purchasePrice || 0), 0);
    const monthExpenses = monthSales.reduce((sum, s) => sum + (s.car?.carExpenses.reduce((eSum, e) => eSum + Number(e.amount), 0) || 0), 0);

    monthlyData.push({
      month: monthStart.toLocaleString('default', { month: 'short', year: '2-digit' }),
      revenue: monthRevenue,
      profit: monthRevenue - monthCost - monthExpenses,
      sales: monthSales.length,
    });
  }

  res.json({
    report: {
      totalRevenue: revenue,
      totalProfit: profit,
      monthlyData,
    },
  });
}
