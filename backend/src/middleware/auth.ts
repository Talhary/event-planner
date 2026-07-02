import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { redis } from '../config/redis';
import { UnauthorizedError, ForbiddenError } from '../errors/custom-errors';

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretjwtkeychangeinproduction';

export interface UserPayload {
  id: string;
  email: string;
  role: 'user' | 'organizer' | 'admin';
  status: 'active' | 'suspended';
}

declare global {
  namespace Express {
    interface Request {
      user?: UserPayload;
    }
  }
}

export const authenticateToken = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      throw new UnauthorizedError('Access token is missing');
    }

    // Check Redis blacklist
    const isBlacklisted = await redis.get(`blacklist:${token}`);
    if (isBlacklisted) {
      throw new UnauthorizedError('Token has been invalidated (logged out)');
    }

    jwt.verify(token, JWT_SECRET, (err, decoded) => {
      if (err) {
        return next(new UnauthorizedError('Invalid or expired token'));
      }
      req.user = decoded as UserPayload;
      if (req.user.status === 'suspended') {
        return next(new ForbiddenError('User account is suspended'));
      }
      next();
    });
  } catch (error) {
    next(error);
  }
};

export const requireAuth = (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
    return next(new UnauthorizedError('Authentication required'));
  }
  next();
};

export const requireRoles = (roles: Array<'user' | 'organizer' | 'admin'>) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new UnauthorizedError('Authentication required'));
    }
    if (!roles.includes(req.user.role)) {
      return next(new ForbiddenError('Forbidden: insufficient permissions'));
    }
    next();
  };
};
