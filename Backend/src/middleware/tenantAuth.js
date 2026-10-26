import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { UnauthorizedError, ForbiddenError } from '../errors/index.js';

/**
 * Middleware to authenticate tenant users against their isolated company database
 */
export async function requireTenantAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedError('Tenant authorization token required');
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, env.TENANT_JWT_SECRET);

    if (decoded.type !== 'tenant') {
      throw new UnauthorizedError('Invalid token type for tenant access');
    }

    // Critical security check: Ensure the token was issued for this specific company
    if (decoded.companySlug !== req.tenantSlug) {
      throw new ForbiddenError(
        'Token does not belong to the requested company tenant (cross-tenant access prohibited)'
      );
    }

    // Query user in their own tenant database
    const user = await req.tenantDb.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        status: true,
        departmentId: true,
        createdAt: true
      }
    });

    if (!user) {
      throw new UnauthorizedError('User account not found in this company');
    }

    if (user.status !== 'ACTIVE') {
      throw new ForbiddenError(`User account is ${user.status.toLowerCase()}`);
    }

    req.tenantUser = user;
    next();
  } catch (err) {
    next(err);
  }
}

/**
 * Tenant Role-Based Access Control (RBAC) middleware
 */
export function requireTenantRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.tenantUser) {
      return next(new UnauthorizedError('Tenant authentication required'));
    }

    if (allowedRoles.length > 0 && !allowedRoles.includes(req.tenantUser.role)) {
      return next(
        new ForbiddenError(
          `Forbidden: Insufficient privileges. Required: [${allowedRoles.join(', ')}]. Current: ${req.tenantUser.role}`
        )
      );
    }

    next();
  };
}
