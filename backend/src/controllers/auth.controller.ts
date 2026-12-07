import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcrypt';
import { z } from 'zod';
import { prisma } from '../utils/prisma';
import { signAccessToken, signRefreshToken, verifyToken } from '../utils/jwt';

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(2),
  phone: z.string().optional(),
  // First showroom (created during registration)
  showroomName: z.string().min(2).optional(),
  showroomAddress: z.string().optional(),
  showroomPhone: z.string().optional(),
  city: z.string().optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

export async function register(req: Request, res: Response) {
  try {
    const data = registerSchema.parse(req.body);

    const existing = await prisma.user.findUnique({ where: { email: data.email } });
    if (existing) {
      return res.status(409).json({ error: 'This email is already registered' });
    }
    if (data.phone) {
      const existingPhone = await prisma.user.findFirst({ where: { phone: data.phone } });
      if (existingPhone) {
        return res.status(409).json({ error: 'This phone number is already registered' });
      }
    }

    const passwordHash = await bcrypt.hash(data.password, 10);

    const user = await prisma.user.create({
      data: {
        email: data.email,
        passwordHash,
        name: data.name,
        phone: data.phone,
        active: true,
        showrooms: data.showroomName
          ? {
              create: {
                showroom: {
                  create: {
                    name: data.showroomName,
                    address: data.showroomAddress,
                    phone: data.showroomPhone,
                  },
                },
                role: 'OWNER',
              },
            }
          : undefined,
      },
      include: {
        showrooms: { include: { showroom: true } },
      },
    });

    // Resolve role/showroom for the token (same shape as login)
    const userShowroom = user.showrooms?.[0];

    const payload = {
      userId: user.id,
      email: user.email,
      role: userShowroom?.role || 'OWNER',
      showroomId: userShowroom?.showroomId,
    };

    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);

    res.status(201).json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: payload.role,
        showroomId: payload.showroomId,
        showroomName: userShowroom?.showroom?.name,
      },
      accessToken,
      refreshToken,
    });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: err.errors });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function login(req: Request, res: Response) {
  try {
    const data = loginSchema.parse(req.body);

    const user = await prisma.user.findUnique({ where: { email: data.email } });
    if (!user || !user.active) {
      return res.status(401).json({ error: 'Invalid credentials or account deactivated' });
    }

    const valid = await bcrypt.compare(data.password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Find user's default showroom (first assigned)
    const userShowroom = await prisma.userShowroom.findFirst({
      where: { userId: user.id },
      include: { showroom: true },
    });

    const payload = {
      userId: user.id,
      email: user.email,
      role: userShowroom?.role || 'OWNER',
      showroomId: userShowroom?.showroomId,
    };

    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);

    res.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: payload.role,
        showroomId: payload.showroomId,
        showroomName: userShowroom?.showroom?.name,
      },
      accessToken,
      refreshToken,
    });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: err.errors });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function me(req: Request, res: Response) {
  const userId = (req as any).user?.userId;
  if (!userId) return res.status(401).json({ error: 'Not authenticated' });

  const userShowroom = await prisma.userShowroom.findFirst({
    where: { userId },
    include: { showroom: true },
  });

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, name: true, phone: true, active: true },
  });

  res.json({
    user: {
      ...user,
      role: userShowroom?.role,
      showroomId: userShowroom?.showroomId,
      showroomName: userShowroom?.showroom?.name,
    },
  });
}

export async function refresh(req: Request, res: Response) {
  const { refreshToken } = req.body;
  if (!refreshToken) return res.status(401).json({ error: 'Refresh token required' });

  const payload = verifyToken(refreshToken);
  if (!payload) return res.status(401).json({ error: 'Invalid or expired refresh token' });

  const accessToken = signAccessToken({
    userId: payload.userId,
    email: payload.email,
    role: payload.role,
    showroomId: payload.showroomId,
  });

  res.json({ accessToken });
}

export async function logout(req: Request, res: Response) {
  res.json({ message: 'Logged out successfully' });
}

export async function forgotPassword(req: Request, res: Response) {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: 'Email required' });

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    // Don't reveal whether email exists
    return res.json({ message: 'If the email exists, a reset link has been sent' });
  }

  // In production, send email with reset token. For now, just acknowledge.
  res.json({ message: 'If the email exists, a reset link has been sent' });
}

export async function resetPassword(req: Request, res: Response) {
  const { token } = req.params;
  const { password } = req.body;

  if (!token || !password || password.length < 6) {
    return res.status(400).json({ error: 'Valid token and password (min 6 chars) required' });
  }

  // For demo: accept reset. In production, validate token against stored reset record.
  res.json({ message: 'Password reset successfully' });
}
