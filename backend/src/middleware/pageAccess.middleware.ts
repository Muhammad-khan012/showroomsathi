import { Request, Response, NextFunction } from 'express';
import { prisma } from '../utils/prisma';

const ROLE_DEFAULTS: Record<string, string[]> = {
  OWNER: ['dashboard','inventory','leads','sales','purchases','installments','payments','cheques','expenses','brokers','notifications','audit','reports','staff','settings'],
  MANAGER: ['dashboard','inventory','leads','sales','purchases','installments','payments','cheques','expenses','brokers','notifications','audit','reports'],
  SALESMAN: ['dashboard','inventory','leads','sales'],
  ACCOUNTANT: ['dashboard','payments','cheques','expenses','installments','reports','brokers'],
};

const ROUTE_PAGE: Record<string, string> = {
  '/cars': 'inventory',
  '/dashboard': 'dashboard',
  '/leads': 'leads',
  '/sales': 'sales',
  '/purchases': 'purchases',
  '/installments': 'installments',
  '/payments': 'payments',
  '/cheques': 'cheques',
  '/expenses': 'expenses',
  '/staff': 'staff',
  '/brokers': 'brokers',
  '/reports': 'reports',
  '/notifications': 'notifications',
  '/audit': 'audit',
};

export async function checkPageAccess(req: Request, res: Response, next: NextFunction) {
  const user = (req as any).user;
  if (!user) return res.status(401).json({ error: 'Authentication required' });
  if (user.role === 'OWNER') return next();
  // determine page key from path
  const path = req.baseUrl || req.path;
  let pageKey: string | undefined;
  for (const prefix of Object.keys(ROUTE_PAGE)) {
    if (path.startsWith(prefix) || req.originalUrl.startsWith('/api/v1' + prefix)) {
      pageKey = ROUTE_PAGE[prefix];
      break;
    }
  }
  if (!pageKey) return next(); // unmapped routes (showrooms, customers, sync) open

  // load allowedPages from DB membership
  const membership = await prisma.userShowroom.findFirst({ where: { userId: user.userId, showroomId: user.showroomId } });
  const allowed = (membership?.allowedPages as string[] | null) ?? ROLE_DEFAULTS[user.role] ?? [];
  if (!allowed.includes(pageKey)) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  next();
}
