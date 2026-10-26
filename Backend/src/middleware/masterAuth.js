import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { masterPrisma } from '../database/masterClient.js';
import { UnauthorizedError, ForbiddenError } from '../errors/index.js';

/**
 * Middleware to require and verify Super Admin authentication via JWT
 */
export async function requireSuperAdminAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedError('Super Admin authorization token required');
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, env.MASTER_JWT_SECRET);

    if (decoded.type !== 'master') {
      throw new UnauthorizedError('Invalid token type for master administrative access');
    }

    const admin = await masterPrisma.superAdmin.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        createdAt: true
      }
    });

    if (!admin) {
      throw new UnauthorizedError('Super Admin account no longer exists');
    }

    if (!admin.isActive) {
      throw new ForbiddenError('Super Admin account is deactivated');
    }

    req.superAdmin = admin;
    next();
  } catch (err) {
    next(err);
  }
}

/**
 * Role-Based Access Control for Super Admin roles
 */
export function requireSuperAdminRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.superAdmin) {
      return next(new UnauthorizedError('Authentication required'));
    }

    if (allowedRoles.length > 0 && !allowedRoles.includes(req.superAdmin.role)) {
      return next(
        new ForbiddenError(`Forbidden: Requires one of [${allowedRoles.join(', ')}] role. Current: ${req.superAdmin.role}`)
      );
    }

    next();
  };
}
