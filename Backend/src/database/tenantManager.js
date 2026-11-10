import { prisma } from './masterClient.js';
import { COMPANY_STATUS } from '../config/constants.js';
import { NotFoundError, ForbiddenError, AppError } from '../errors/index.js';

const TENANT_MODELS = new Set([
  'user',
  'department',
  'customer',
  'employee',
  'project',
  'projectAssignment',
  'supplier',
  'contractor',
  'item',
  'tenantAuditLog'
]);

function isTenantModel(model) {
  if (!model) return false;
  const normalized = model.charAt(0).toLowerCase() + model.slice(1);
  return TENANT_MODELS.has(normalized);
}

function getModelDelegateName(model) {
  return model.charAt(0).toLowerCase() + model.slice(1);
}

/**
 * Creates a scoped Prisma client extension that strictly isolates all operations
 * to a single company's `tenantId` in the shared database.
 */
function createScopedTenantClient(tenantId) {
  return prisma.$extends({
    name: `tenant-${tenantId}`,
    query: {
      $allModels: {
        async findMany({ model, args, query }) {
          if (isTenantModel(model)) {
            args.where = { ...(args.where || {}), tenantId };
          }
          return query(args);
        },
        async findFirst({ model, args, query }) {
          if (isTenantModel(model)) {
            args.where = { ...(args.where || {}), tenantId };
          }
          return query(args);
        },
        async findUnique({ model, args, query }) {
          if (isTenantModel(model)) {
            const delegate = getModelDelegateName(model);
            return prisma[delegate].findFirst({
              ...args,
              where: { ...(args.where || {}), tenantId }
            });
          }
          return query(args);
        },
        async count({ model, args, query }) {
          if (isTenantModel(model)) {
            args.where = { ...(args.where || {}), tenantId };
          }
          return query(args);
        },
        async aggregate({ model, args, query }) {
          if (isTenantModel(model)) {
            args.where = { ...(args.where || {}), tenantId };
          }
          return query(args);
        },
        async groupBy({ model, args, query }) {
          if (isTenantModel(model)) {
            args.where = { ...(args.where || {}), tenantId };
          }
          return query(args);
        },
        async create({ model, args, query }) {
          if (isTenantModel(model)) {
            args.data = { ...(args.data || {}), tenantId };
          }
          return query(args);
        },
        async createMany({ model, args, query }) {
          if (isTenantModel(model)) {
            if (Array.isArray(args.data)) {
              args.data = args.data.map((item) => ({ ...item, tenantId }));
            } else if (args.data) {
              args.data = { ...args.data, tenantId };
            }
          }
          return query(args);
        },
        async update({ model, args, query }) {
          if (isTenantModel(model)) {
            const delegate = getModelDelegateName(model);
            const existing = await prisma[delegate].findFirst({
              where: { ...(args.where || {}), tenantId },
              select: { id: true }
            });
            if (!existing) {
              throw new NotFoundError(`${model} record not found in this company tenant.`);
            }
            // Execute the update on verified ID
            args.where = { id: existing.id };
          }
          return query(args);
        },
        async updateMany({ model, args, query }) {
          if (isTenantModel(model)) {
            args.where = { ...(args.where || {}), tenantId };
          }
          return query(args);
        },
        async delete({ model, args, query }) {
          if (isTenantModel(model)) {
            const delegate = getModelDelegateName(model);
            const existing = await prisma[delegate].findFirst({
              where: { ...(args.where || {}), tenantId },
              select: { id: true }
            });
            if (!existing) {
              throw new NotFoundError(`${model} record not found in this company tenant.`);
            }
            args.where = { id: existing.id };
          }
          return query(args);
        },
        async deleteMany({ model, args, query }) {
          if (isTenantModel(model)) {
            args.where = { ...(args.where || {}), tenantId };
          }
          return query(args);
        }
      }
    }
  });
}

class TenantConnectionPoolManager {
  constructor() {
    this.clients = new Map();
  }

  /**
   * Retrieves or instantiates a scoped Prisma client for a company (by slug or ID)
   */
  async getClient(slugOrId) {
    if (!slugOrId) {
      throw new NotFoundError('Missing tenant company identifier.');
    }
    const key = String(slugOrId).toLowerCase().trim();

    const company = await prisma.company.findFirst({
      where: {
        OR: [{ id: slugOrId }, { slug: key }]
      }
    });

    if (!company) {
      throw new NotFoundError(`Tenant company '${slugOrId}' does not exist.`);
    }

    if (company.status === COMPANY_STATUS.SUSPENDED) {
      throw new ForbiddenError(
        `Company account '${company.name}' is currently suspended. ${
          company.suspendedReason ? `Reason: ${company.suspendedReason}` : 'Please contact support.'
        }`
      );
    }

    if (company.status === COMPANY_STATUS.PROVISIONING) {
      throw new AppError(`Company '${company.name}' is being configured. Please retry shortly.`, 423);
    }

    if (company.status !== COMPANY_STATUS.ACTIVE) {
      throw new ForbiddenError(`Company '${company.name}' is not active (Status: ${company.status}).`);
    }

    return this.getTenantScopedClient(company.id);
  }

  /**
   * Returns a scoped client by tenant ID
   */
  getTenantScopedClient(tenantId) {
    if (!this.clients.has(tenantId)) {
      this.clients.set(tenantId, createScopedTenantClient(tenantId));
    }
    return this.clients.get(tenantId);
  }

  /**
   * Checks database connectivity & company status
   */
  async checkTenantHealth(slug) {
    try {
      const company = await prisma.company.findUnique({
        where: { slug: slug.toLowerCase().trim() }
      });

      if (!company) {
        return { slug, status: 'NOT_FOUND', error: 'Company record does not exist' };
      }

      await prisma.$queryRaw`SELECT 1`;

      return {
        slug,
        status: company.status === 'ACTIVE' ? 'HEALTHY' : 'UNHEALTHY',
        companyStatus: company.status,
        database: 'Single Shared Database'
      };
    } catch (err) {
      return {
        slug,
        status: 'UNHEALTHY',
        error: err.message
      };
    }
  }

  async invalidateTenant(slugOrId) {
    if (!slugOrId) {
      this.clients.clear();
      return;
    }
    this.clients.delete(slugOrId);
  }

  async disconnectAll() {
    this.clients.clear();
  }
}

export const tenantPool = new TenantConnectionPoolManager();
