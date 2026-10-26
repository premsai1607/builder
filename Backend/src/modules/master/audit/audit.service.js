import { masterPrisma } from '../../../database/masterClient.js';

export async function listAuditLogs({ page = 1, limit = 20, action, companyId }) {
  const skip = (page - 1) * limit;
  const where = {};

  if (action) {
    where.action = action;
  }

  if (companyId) {
    where.companyId = companyId;
  }

  const [total, items] = await Promise.all([
    masterPrisma.auditLog.count({ where }),
    masterPrisma.auditLog.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        admin: {
          select: { id: true, name: true, email: true, role: true }
        },
        company: {
          select: { id: true, name: true, slug: true, status: true }
        }
      }
    })
  ]);

  return {
    items,
    meta: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    }
  };
}
