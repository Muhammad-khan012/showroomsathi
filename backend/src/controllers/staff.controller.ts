import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../utils/prisma';

const employeeSchema = z.object({
  name: z.string().min(1),
  phone: z.string().min(1),
  cnic: z.string().optional(),
  role: z.string().min(1),
  salary: z.number().nonnegative(),
  joinDate: z.string().transform((v) => new Date(v)),
});

export async function listEmployees(req: Request, res: Response) {
  const showroomId = (req as any).user?.showroomId;
  if (!showroomId) return res.status(400).json({ error: 'Showroom ID required' });

  const { page = '1', limit = '10' } = req.query;
  const pageNum = parseInt(page as string, 10);
  const limitNum = parseInt(limit as string, 10);

  const [employees, total] = await Promise.all([
    prisma.employee.findMany({
      where: { showroomId, deletedAt: null },
      skip: (pageNum - 1) * limitNum,
      take: limitNum,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.employee.count({ where: { showroomId, deletedAt: null } }),
  ]);

  res.json({ employees, pagination: { total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) } });
}

export async function createEmployee(req: Request, res: Response) {
  try {
    const showroomId = (req as any).user?.showroomId;
    if (!showroomId) return res.status(400).json({ error: 'Showroom ID required' });
    const data = employeeSchema.parse(req.body);

    const employee = await prisma.employee.create({
      data: { ...data, showroomId },
    });

    res.status(201).json({ employee });
  } catch (err) {
    if (err instanceof z.ZodError) return res.status(400).json({ error: err.errors });
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function getAttendance(req: Request, res: Response) {
  const showroomId = (req as any).user?.showroomId;
  const { employeeId, month } = req.query;

  const where: any = {
    employee: { showroomId },
  };
  if (employeeId) where.employeeId = employeeId;
  if (month) {
    const [yearStr, monthStr] = String(month).split('-');
    const year = Number(yearStr);
    const monthNum = Number(monthStr);
    if (!Number.isNaN(year) && !Number.isNaN(monthNum) && monthNum >= 1 && monthNum <= 12) {
      const start = new Date(year, monthNum - 1, 1);
      const end = new Date(year, monthNum, 1);
      where.date = { gte: start, lt: end };
    }
  }

  const attendances = await prisma.attendance.findMany({
    where,
    orderBy: { date: 'desc' },
  });

  res.json({ attendance: attendances });
}
