import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt';

interface AuthRequest extends Request {
  user?: {
    userId: string;
    email: string;
    role: string;
    showroomId?: string;
  };
}

export function authenticate(req: AuthRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  const token = authHeader.split(' ')[1];
  const payload = verifyToken(token);

  if (!payload) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }

  req.user = {
    userId: payload.userId,
    email: payload.email,
    role: payload.role,
    showroomId: payload.showroomId,
  };

  next();
}

/**
 * RBAC Middleware
 * Usage: router.get('/', authenticate, authorize(['OWNER', 'MANAGER']), handler)
 */
export function authorize(allowedRoles: string[]) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Insufficient permissions for this action' });
    }

    next();
  };
}

/**
 * Ensure the user belongs to a showroom
 */
export function requireShowroom(req: AuthRequest, res: Response, next: NextFunction) {
  if (!req.user?.showroomId) {
    return res.status(400).json({ error: 'User is not assigned to any showroom' });
  }
  next();
}

export default { authenticate, authorize, requireShowroom };
