import { tenantPool } from '../database/tenantManager.js';
import { BadRequestError } from '../errors/index.js';

/**
 * Middleware that retrieves the tenant-isolated Prisma Client for the current tenant
 * and attaches it to req.tenantDb
 */
export async function attachTenantDb(req, res, next) {
  try {
    if (!req.company || !req.company.id) {
      throw new BadRequestError('Tenant context must be resolved before attaching database client.');
    }

    req.tenantDb = tenantPool.getTenantScopedClient(req.company.id);
    next();
  } catch (err) {
    next(err);
  }
}
