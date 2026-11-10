import bcrypt from 'bcryptjs';
import { masterPrisma } from '../../../database/masterClient.js';
import {
  provisionTenantDatabase,
  dropTenantDatabase,
  formatTenantDbName
} from '../../../database/provisioner.js';
import { tenantPool } from '../../../database/tenantManager.js';
import { invalidateCompanyCache } from '../../../middleware/tenantResolver.js';
import { env } from '../../../config/env.js';
import { COMPANY_STATUS } from '../../../config/constants.js';
import { ConflictError, NotFoundError, BadRequestError } from '../../../errors/index.js';

export async function createCompany({
  name,
  slug,
  description,
  adminEmail,
  adminPassword,
  adminFirstName,
  adminLastName,
  plan,
  maxUsers,
  customDbHost,
  customDbPort,
  customDbUser,
  customDbPassword,
  customDbSsl,
  adminId,
  ipAddress,
  userAgent
}) {
  const normalizedSlug = slug.toLowerCase().trim();

  // Check if company slug already exists
  const existing = await masterPrisma.company.findUnique({
    where: { slug: normalizedSlug }
  });

  if (existing) {
    throw new ConflictError(`Company slug '${normalizedSlug}' is already registered`);
  }

  const dbHost = customDbHost || env.PG_HOST;
  const dbPort = customDbPort || env.PG_PORT;
  const dbUser = customDbUser || env.PG_USER;
  const dbPassword = customDbPassword || env.PG_PASSWORD;
  const dbSsl = customDbSsl || false;
  const dbName = formatTenantDbName(normalizedSlug);

  // 1. Record company in single shared DB
  const company = await masterPrisma.company.create({
    data: {
      name,
      slug: normalizedSlug,
      description,
      status: COMPANY_STATUS.PROVISIONING,
      dbHost,
      dbPort,
      dbName,
      dbUser,
      dbPassword,
      dbSsl,
      adminEmail: adminEmail.toLowerCase().trim(),
      plan,
      maxUsers
    }
  });

  try {
    // 2. Provision initial tenant admin user associated with this company
    console.log(`[CompanyService] Initializing tenant context for company '${normalizedSlug}'...`);
    const provisionResult = await provisionTenantDatabase({
      companyId: company.id,
      slug: normalizedSlug,
      adminEmail,
      adminPassword,
      adminFirstName,
      adminLastName,
      customDbName: dbName,
      dbHost,
      dbPort,
      dbUser,
      dbPassword,
      dbSsl
    });

    // 3. Update status to ACTIVE
    const activatedCompany = await masterPrisma.company.update({
      where: { id: company.id },
      data: {
        status: COMPANY_STATUS.ACTIVE
      }
    });

    // 4. Log master audit trail
    await masterPrisma.auditLog.create({
      data: {
        action: 'COMPANY_CREATED',
        adminId,
        companyId: company.id,
        ipAddress,
        userAgent,
        details: {
          slug: normalizedSlug,
          name,
          dbName,
          plan,
          adminEmail
        }
      }
    });

    // Invalidate company cache
    invalidateCompanyCache(normalizedSlug);

    return {
      company: sanitizeCompany(activatedCompany),
      initialAdmin: provisionResult.adminUser
    };
  } catch (err) {
    console.error(`[CompanyService] Initialization failed for company '${normalizedSlug}':`, err.message);

    // Update company status to FAILED in Master DB for tracking
    await masterPrisma.company
      .update({
        where: { id: company.id },
        data: {
          status: COMPANY_STATUS.FAILED,
          suspendedReason: `Initialization error: ${err.message}`
        }
      })
      .catch(() => {});

    throw err;
  }
}

export async function listCompanies({ page = 1, limit = 20, search, status }) {
  const skip = (page - 1) * limit;
  const where = {};

  if (status) {
    where.status = status;
  }

  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { slug: { contains: search, mode: 'insensitive' } },
      { adminEmail: { contains: search, mode: 'insensitive' } }
    ];
  }

  const [total, items] = await Promise.all([
    masterPrisma.company.count({ where }),
    masterPrisma.company.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' }
    })
  ]);

  return {
    items: items.map(sanitizeCompany),
    meta: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    }
  };
}

export async function getCompanyByIdOrSlug(idOrSlug) {
  const company = await findCompanyByIdOrSlug(idOrSlug);

  // Health check for tenant database
  let health = { status: 'UNKNOWN' };
  let stats = null;

  if (company.status === COMPANY_STATUS.ACTIVE) {
    health = await tenantPool.checkTenantHealth(company.slug);

    if (health.status === 'HEALTHY') {
      try {
        const client = await tenantPool.getClient(company.slug);
        const [userCount, projectCount, departmentCount, employeeCount] = await Promise.all([
          client.user.count(),
          client.project.count(),
          client.department.count(),
          client.employee.count()
        ]);
        stats = { userCount, projectCount, departmentCount, employeeCount };
      } catch (err) {
        console.error(`Failed to fetch stats for ${company.slug}:`, err.message);
      }
    }
  }

  return {
    company: sanitizeCompany(company),
    health,
    stats
  };
}

export async function updateCompany(idOrSlug, data, { adminId, ipAddress, userAgent }) {
  const company = await findCompanyByIdOrSlug(idOrSlug);

  const updated = await masterPrisma.company.update({
    where: { id: company.id },
    data: {
      name: data.name !== undefined ? data.name : undefined,
      description: data.description !== undefined ? data.description : undefined,
      adminEmail: data.adminEmail !== undefined ? data.adminEmail.toLowerCase().trim() : undefined,
      plan: data.plan !== undefined ? data.plan : undefined,
      maxUsers: data.maxUsers !== undefined ? data.maxUsers : undefined
    }
  });

  invalidateCompanyCache(company.slug);

  await masterPrisma.auditLog.create({
    data: {
      action: 'COMPANY_UPDATED',
      adminId,
      companyId: company.id,
      ipAddress,
      userAgent,
      details: data
    }
  });

  return sanitizeCompany(updated);
}

export async function suspendCompany(idOrSlug, reason, { adminId, ipAddress, userAgent }) {
  const company = await findCompanyByIdOrSlug(idOrSlug);

  if (company.status === COMPANY_STATUS.SUSPENDED) {
    throw new BadRequestError('Company is already suspended');
  }

  const updated = await masterPrisma.company.update({
    where: { id: company.id },
    data: {
      status: COMPANY_STATUS.SUSPENDED,
      suspendedReason: reason || 'Administrative suspension',
      suspendedAt: new Date()
    }
  });

  // Evict connection pool & caches immediately
  invalidateCompanyCache(company.slug);
  await tenantPool.invalidateTenant(company.slug);

  await masterPrisma.auditLog.create({
    data: {
      action: 'COMPANY_SUSPENDED',
      adminId,
      companyId: company.id,
      ipAddress,
      userAgent,
      details: { reason }
    }
  });

  return sanitizeCompany(updated);
}

export async function activateCompany(idOrSlug, { adminId, ipAddress, userAgent }) {
  const company = await findCompanyByIdOrSlug(idOrSlug);

  if (company.status === COMPANY_STATUS.ACTIVE) {
    throw new BadRequestError('Company is already active');
  }

  const updated = await masterPrisma.company.update({
    where: { id: company.id },
    data: {
      status: COMPANY_STATUS.ACTIVE,
      suspendedReason: null,
      suspendedAt: null
    }
  });

  invalidateCompanyCache(company.slug);

  await masterPrisma.auditLog.create({
    data: {
      action: 'COMPANY_ACTIVATED',
      adminId,
      companyId: company.id,
      ipAddress,
      userAgent,
      details: { previousStatus: company.status }
    }
  });

  return sanitizeCompany(updated);
}

export async function deleteCompany(idOrSlug, { dropDatabase = false, adminId, ipAddress, userAgent }) {
  const company = await findCompanyByIdOrSlug(idOrSlug);

  // Invalidate cache and terminate any live connections
  invalidateCompanyCache(company.slug);
  await tenantPool.invalidateTenant(company.slug);

  if (dropDatabase) {
    await dropTenantDatabase(company.dbName);
  }

  // Delete company record from shared DB (ON DELETE CASCADE removes all tenant records)
  await masterPrisma.company.delete({
    where: { id: company.id }
  });

  await masterPrisma.auditLog.create({
    data: {
      action: 'COMPANY_DELETED',
      adminId,
      ipAddress,
      userAgent,
      details: {
        companyId: company.id,
        slug: company.slug,
        name: company.name,
        dbName: company.dbName,
        databaseDropped: dropDatabase
      }
    }
  });

  return {
    success: true,
    message: `Company '${company.name}' (${company.slug}) deleted successfully. ${dropDatabase ? 'Database was dropped.' : 'Physical database was preserved.'}`
  };
}

export async function listTenantAdmins(idOrSlug) {
  const company = await findCompanyByIdOrSlug(idOrSlug);

  const admins = await masterPrisma.user.findMany({
    where: {
      tenantId: company.id
    },
    select: {
      id: true,
      tenantId: true,
      email: true,
      firstName: true,
      lastName: true,
      role: true,
      status: true,
      phoneNumber: true,
      lastLoginAt: true,
      createdAt: true,
      updatedAt: true
    },
    orderBy: [
      { role: 'asc' },
      { createdAt: 'asc' }
    ]
  });

  return {
    company: sanitizeCompany(company),
    admins
  };
}

export async function resetTenantAdminPassword(
  idOrSlug,
  userId,
  password,
  { adminId, ipAddress, userAgent }
) {
  const company = await findCompanyByIdOrSlug(idOrSlug);

  let user = null;
  if (userId) {
    user = await masterPrisma.user.findFirst({
      where: {
        id: userId,
        tenantId: company.id
      }
    });
  }

  if (!user) {
    // Try to find by company's registered adminEmail
    user = await masterPrisma.user.findFirst({
      where: {
        tenantId: company.id,
        email: company.adminEmail.toLowerCase().trim()
      }
    });
  }

  if (!user) {
    // Try to find any COMPANY_ADMIN for this tenant
    user = await masterPrisma.user.findFirst({
      where: {
        tenantId: company.id,
        role: 'COMPANY_ADMIN'
      }
    });
  }

  const passwordHash = await bcrypt.hash(password, 12);

  if (!user) {
    // If somehow the user record doesn't exist yet, provision it
    user = await masterPrisma.user.create({
      data: {
        tenantId: company.id,
        email: company.adminEmail.toLowerCase().trim(),
        passwordHash,
        firstName: 'Company',
        lastName: 'Admin',
        role: 'COMPANY_ADMIN',
        status: 'ACTIVE'
      }
    });
  } else {
    user = await masterPrisma.user.update({
      where: { id: user.id },
      data: { passwordHash }
    });
  }

  await masterPrisma.auditLog.create({
    data: {
      action: 'TENANT_ADMIN_PASSWORD_RESET',
      adminId,
      companyId: company.id,
      ipAddress,
      userAgent,
      details: {
        targetUserId: user.id,
        targetEmail: user.email,
        companySlug: company.slug
      }
    }
  });

  return {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    role: user.role,
    updatedAt: user.updatedAt
  };
}

async function findCompanyByIdOrSlug(idOrSlug) {
  const company = await masterPrisma.company.findFirst({
    where: {
      OR: [{ id: idOrSlug }, { slug: idOrSlug.toLowerCase().trim() }]
    }
  });

  if (!company) {
    throw new NotFoundError(`Company '${idOrSlug}' not found`);
  }

  return company;
}

function sanitizeCompany(company) {
  if (!company) return null;
  // eslint-disable-next-line no-unused-vars
  const { dbPassword, ...safeCompany } = company;
  return safeCompany;
}
