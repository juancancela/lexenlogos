import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config/index.js';
import { prisma } from '../lib/prisma.js';

export interface AuthPayload {
  userId: string;
  role: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        role: string;
      };
    }
  }
}

export function authenticateToken(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;

  if (!token) {
    res.status(401).json({ success: false, error: 'Authentication required' });
    return;
  }

  try {
    const payload = jwt.verify(token, config.jwt.secret) as AuthPayload;

    prisma.user.findUnique({
      where: { id: payload.userId },
      select: { id: true, email: true, role: true, isActive: true, isBanned: true },
    }).then((user) => {
      if (!user || !user.isActive || user.isBanned) {
        res.status(403).json({ success: false, error: 'Account is not accessible' });
        return;
      }
      req.user = { id: user.id, email: user.email, role: user.role };
      next();
    }).catch(next);
  } catch {
    res.status(401).json({ success: false, error: 'Invalid or expired token' });
  }
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  if (!req.user || !['ADMIN', 'SUPER_ADMIN'].includes(req.user.role)) {
    res.status(403).json({ success: false, error: 'Admin access required' });
    return;
  }
  next();
}

export function generateAccessToken(userId: string, role: string): string {
  return jwt.sign({ userId, role } as AuthPayload, config.jwt.secret, {
    expiresIn: config.jwt.accessExpiresIn,
  });
}

export function generateRefreshToken(userId: string, role: string): string {
  return jwt.sign({ userId, role } as AuthPayload, config.jwt.refreshSecret, {
    expiresIn: config.jwt.refreshExpiresIn,
  });
}

export function verifyRefreshToken(token: string): AuthPayload {
  return jwt.verify(token, config.jwt.refreshSecret) as AuthPayload;
}
