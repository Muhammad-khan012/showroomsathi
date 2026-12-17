import { Request, Response } from 'express';
import { z } from 'zod';
import bcrypt from 'bcrypt';
import { prisma } from '../utils/prisma';

const PAGE_KEYS = ['dashboard','inventory','leads','sales','purchases','installments','payments','cheques','expenses','brokers','notifications','audit','reports','staff','settings'];

const DEFAULTS: Record<string,string[]> = {
  MANAGER: PAGE_KEYS.filter(p=>p!=='staff' && p!=='settings'),
  SALESMAN: ['inventory','leads','sales'],
  ACCOUNTANT: ['payments','cheques','expenses','installments','reports'],
};

const createSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  role: z.enum(['MANAGER','SALESMAN','ACCOUNTANT']),
  allowedPages: z.array(z.string()).optional(),
});

export async function listStaffUsers(req: Request, res: Response) {
  const showroomId = (req as any).user?.showroomId;
  if (!showroomId) return res.status(400).json({ error: 'Showroom ID required' });
  const rows = await prisma.userShowroom.findMany({
    where: { showroomId },
    include: { user: true },
  });
  res.json({ users: rows.map(r=>({ id:r.user.id, name:r.user.name, email:r.user.email, active:r.user.active, role:r.role, allowedPages: r.allowedPages ?? DEFAULTS[r.role] ?? [] })) });
}

export async function createStaffUser(req: Request, res: Response) {
  try {
    const requesterRole = (req as any).user?.role;
    if (requesterRole !== 'OWNER') return res.status(403).json({ error: 'Forbidden' });
    const showroomId = (req as any).user?.showroomId;
    if (!showroomId) return res.status(400).json({ error: 'Showroom ID required' });
    const data = createSchema.parse(req.body);
    const existing = await prisma.user.findUnique({ where: { email: data.email } });
    if (existing) return res.status(409).json({ error: 'Email already registered' });
    const passwordHash = await bcrypt.hash(data.password, 10);
    const pages = data.allowedPages ?? DEFAULTS[data.role];
    const user = await prisma.user.create({
      data: {
        email: data.email,
        passwordHash,
        name: data.name,
        active: true,
        showrooms: { create: { showroomId, role: data.role as any, allowedPages: pages } },
      },
    });
    res.status(201).json({ user: { id: user.id, email: user.email, name: user.name, role: data.role, allowedPages: pages } });
  } catch (err: any) {
    if (err instanceof z.ZodError) return res.status(400).json({ error: err.errors });
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function updateStaffUser(req: Request, res: Response) {
  try {
    const requesterRole = (req as any).user?.role;
    if (requesterRole !== 'OWNER') return res.status(403).json({ error: 'Forbidden' });
    const showroomId = (req as any).user?.showroomId;
    const { id } = req.params;
    const schema = z.object({ role: z.enum(['MANAGER','SALESMAN','ACCOUNTANT']).optional(), allowedPages: z.array(z.string()).optional(), active: z.boolean().optional() });
    const data = schema.parse(req.body);
    if (id === (req as any).user?.userId && (data.active === false || data.role)) {
      return res.status(400).json({ error: 'Cannot modify own account' });
    }
    const membership = await prisma.userShowroom.findFirst({ where: { userId: id, showroomId } });
    if (!membership) return res.status(404).json({ error: 'Not found' });
    if (data.role || data.allowedPages) {
      await prisma.userShowroom.update({ where: { id: membership.id }, data: { role: (data.role ?? membership.role) as any, allowedPages: (data.allowedPages ?? membership.allowedPages) as any } });
    }
    if (data.active !== undefined) {
      await prisma.user.update({ where: { id }, data: { active: data.active } });
    }
    res.json({ ok: true });
  } catch (err: any) {
    if (err instanceof z.ZodError) return res.status(400).json({ error: err.errors });
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function resetStaffPassword(req: Request, res: Response) {
  try {
    const requesterRole = (req as any).user?.role;
    if (requesterRole !== 'OWNER') return res.status(403).json({ error: 'Forbidden' });
    const showroomId = (req as any).user?.showroomId;
    const { id } = req.params;
    const schema = z.object({ password: z.string().min(8) });
    const data = schema.parse(req.body);

    const membership = await prisma.userShowroom.findFirst({ where: { userId: id, showroomId } });
    if (!membership) return res.status(404).json({ error: 'Not found' });

    const hash = await bcrypt.hash(data.password, 10);
    await prisma.user.update({ where: { id }, data: { passwordHash: hash } });
    res.json({ ok: true });
  } catch (err: any) {
    if (err instanceof z.ZodError) return res.status(400).json({ error: err.errors });
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function deactivateStaffUser(req: Request, res: Response) {
  try {
    const requesterRole = (req as any).user?.role;
    if (requesterRole !== 'OWNER') return res.status(403).json({ error: 'Forbidden' });
    const showroomId = (req as any).user?.showroomId;
    const requesterId = (req as any).user?.userId;
    const { id } = req.params;

    if (id === requesterId) {
      return res.status(400).json({ error: 'Cannot deactivate own account' });
    }

    const membership = await prisma.userShowroom.findFirst({ where: { userId: id, showroomId } });
    if (!membership) return res.status(404).json({ error: 'Not found' });

    const targetUser = await prisma.user.findUnique({ where: { id } });
    if (!targetUser) return res.status(404).json({ error: 'Not found' });

    // Toggle active status
    const newActiveStatus = !targetUser.active;
    await prisma.user.update({ where: { id }, data: { active: newActiveStatus } });

    res.json({ ok: true, active: newActiveStatus, message: newActiveStatus ? 'User reactivated' : 'User deactivated' });
  } catch (err: any) {
    if (err instanceof z.ZodError) return res.status(400).json({ error: err.errors });
    res.status(500).json({ error: 'Internal server error' });
  }
}
