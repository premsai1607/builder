import { tenantPool } from '../database/tenantManager.js';
import { BadRequestError } from '../errors/index.js';

/**
 * Middleware that retrieves the cached/instantiated PrismaClient for the current tenant
 * and attaches it to req.tenantDb
 */
export async function attachTenantDb(req, res, next) {
  try {
    if (!req.tenantSlug) {
      throw new BadRequestError('Tenant context must be resolved before attaching database client.');
    }

    const tenantDb = await tenantPool.getClient(req.tenantSlug);
    req.tenantDb = tenantDb;

    next();
  } catch (err) {
    next(err);
  }
}
