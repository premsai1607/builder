import bcrypt from 'bcryptjs';
import { prisma } from './masterClient.js';
import { BadRequestError } from '../errors/index.js';

/**
 * Formats a tenant identifier safely
 */
export function formatTenantDbName(slug) {
  const sanitized = slug.toLowerCase().replace(/[^a-z0-9_]/g, '_');
  if (!sanitized) {
    throw new BadRequestError('Invalid company slug for database naming');
  }
  return `tenant_${sanitized}`;
}

/**
 * Builds a connection string if needed
 */
export function buildDatabaseUrl({ host, port, user, password, dbName, ssl = false }) {
  const encodedUser = encodeURIComponent(user);
  const encodedPassword = encodeURIComponent(password);
  const sslParam = ssl ? '?sslmode=require' : '';
  return `postgresql://${encodedUser}:${encodedPassword}@${host}:${port}/${dbName}${sslParam}`;
}

/**
 * Initializes tenant context and provisions initial Company Administrator
 * within the single shared database.
 */
export async function provisionTenantDatabase({
  companyId,
  slug,
  adminEmail,
  adminPassword,
  adminFirstName = 'Company',
  adminLastName = 'Admin'
}) {
  console.log(`[Provisioner] Initializing tenant admin for company '${slug}' (ID: ${companyId}) in shared database...`);

  const passwordHash = await bcrypt.hash(adminPassword, 12);
  const email = adminEmail.toLowerCase().trim();

  const adminUser = await prisma.user.create({
    data: {
      tenantId: companyId,
      email,
      passwordHash,
      firstName: adminFirstName || 'Company',
      lastName: adminLastName || 'Admin',
      role: 'COMPANY_ADMIN',
      status: 'ACTIVE'
    },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      role: true,
      status: true,
      createdAt: true
    }
  });

  console.log(`[Provisioner] Initial Company Admin '${email}' created successfully for tenant '${slug}'.`);

  return {
    success: true,
    dbName: 'single_database',
    adminUser
  };
}

/**
 * In single database architecture, tenant data cleanup is handled
 * via cascading foreign key delete on the Company record.
 */
export async function dropTenantDatabase(dbNameOrId) {
  console.log(`[Provisioner] Single database multi-tenancy: No external database to drop for '${dbNameOrId}'.`);
  return { success: true };
}
