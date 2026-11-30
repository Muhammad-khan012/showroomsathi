import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../utils/prisma';

const showroomSchema = z.object({
  name: z.string().min(2),
  address: z.string().optional(),
  phone: z.string().optional(),
  logoUrl: z.string().optional(),
  ntn: z.string().optional(),
  invoiceFooter: z.string().optional(),
});

export async function listShowrooms(req: Request, res: Response) {
  const userId = (req as any).user?.userId;
  if (!userId) return res.status(401).json({ error: 'Authentication required' });

  const userShowrooms = await prisma.userShowroom.findMany({
    where: { userId },
    include: { showroom: true },
  });

  res.json({
    showrooms: userShowrooms.map((us) => ({
      id: us.showroom.id,
      name: us.showroom.name,
      role: us.role,
      address: us.showroom.address,
      phone: us.showroom.phone,
    })),
  });
}

export async function createShowroom(req: Request, res: Response) {
  try {
    const data = showroomSchema.parse(req.body);
    const userId = (req as any).user?.userId;
    if (!userId) return res.status(401).json({ error: 'Authentication required' });

    const showroom = await prisma.showroom.create({
      data: {
        name: data.name,
        address: data.address,
        phone: data.phone,
        logoUrl: data.logoUrl,
        ntn: data.ntn,
        invoiceFooter: data.invoiceFooter,
        users: {
          create: {
            userId,
            role: 'OWNER',
          },
        },
      },
    });

    res.status(201).json({
      showroom: {
        id: showroom.id,
        name: showroom.name,
        address: showroom.address,
        phone: showroom.phone,
        logoUrl: showroom.logoUrl,
        ntn: showroom.ntn,
        invoiceFooter: showroom.invoiceFooter,
      },
    });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: err.errors });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function updateShowroom(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const data = showroomSchema.partial().parse(req.body);
    const userId = (req as any).user?.userId;
    if (!userId) return res.status(401).json({ error: 'Authentication required' });

    // Verify user owns/manages this showroom
    const membership = await prisma.userShowroom.findFirst({
      where: { userId, showroomId: id },
    });
    if (!membership || (membership.role !== 'OWNER' && membership.role !== 'MANAGER')) {
      return res.status(403).json({ error: 'Not authorized to edit this showroom' });
    }

    const showroom = await prisma.showroom.update({
      where: { id },
      data,
    });

    res.json({ showroom });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: err.errors });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
}
