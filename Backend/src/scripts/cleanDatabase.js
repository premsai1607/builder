import bcrypt from 'bcryptjs';
import { masterPrisma, disconnectMaster } from '../database/masterClient.js';
import { env } from '../config/env.js';

export async function cleanDatabaseKeepSuperAdmin() {
  console.log('============================================================');
  console.log('  CLEANING DATABASE - RETAINING ONLY SUPER ADMIN');
  console.log('============================================================');

  const superAdminEmail = (env.INITIAL_SUPER_ADMIN_EMAIL || 'superadmin@platform.com').toLowerCase().trim();
  const superAdminPassword = env.INITIAL_SUPER_ADMIN_PASSWORD || 'SuperAdmin@Secure123!';
  const superAdminName = env.INITIAL_SUPER_ADMIN_NAME || 'Platform Administrator';

  // 1. Remove all tenant-level and operational data in cascade order
  console.log('[Clean] Deleting operational and tenant data...');

  try {
    await masterPrisma.tenantAuditLog.deleteMany({});
  } catch (e) {
    console.log('[Clean] (Skip tenantAuditLog):', e.message);
  }

  try {
    await masterPrisma.projectAssignment.deleteMany({});
  } catch (e) {
    console.log('[Clean] (Skip projectAssignment):', e.message);
  }

  try {
    await masterPrisma.employee.deleteMany({});
  } catch (e) {
    console.log('[Clean] (Skip employee):', e.message);
  }

  try {
    await masterPrisma.item.deleteMany({});
  } catch (e) {
    console.log('[Clean] (Skip item):', e.message);
  }

  try {
    await masterPrisma.contractor.deleteMany({});
  } catch (e) {
    console.log('[Clean] (Skip contractor):', e.message);
  }

  try {
    await masterPrisma.supplier.deleteMany({});
  } catch (e) {
    console.log('[Clean] (Skip supplier):', e.message);
  }

  try {
    await masterPrisma.customer.deleteMany({});
  } catch (e) {
    console.log('[Clean] (Skip customer):', e.message);
  }

  try {
    await masterPrisma.project.deleteMany({});
  } catch (e) {
    console.log('[Clean] (Skip project):', e.message);
  }

  try {
    await masterPrisma.department.deleteMany({});
  } catch (e) {
    console.log('[Clean] (Skip department):', e.message);
  }

  try {
    await masterPrisma.user.deleteMany({});
  } catch (e) {
    console.log('[Clean] (Skip user):', e.message);
  }

  try {
    await masterPrisma.auditLog.deleteMany({});
  } catch (e) {
    console.log('[Clean] (Skip auditLog):', e.message);
  }

  try {
    await masterPrisma.company.deleteMany({});
  } catch (e) {
    console.log('[Clean] (Skip company):', e.message);
  }

  try {
    await masterPrisma.systemSetting.deleteMany({});
  } catch (e) {
    console.log('[Clean] (Skip systemSetting):', e.message);
  }

  // 2. Remove any other SuperAdmin records except the target SuperAdmin
  console.log(`[Clean] Removing non-primary Super Admin accounts...`);
  await masterPrisma.superAdmin.deleteMany({
    where: {
      email: {
        not: superAdminEmail
      }
    }
  });

  // 3. Ensure the primary SuperAdmin exists and password is synchronized
  console.log(`[Clean] Verifying primary Super Admin '${superAdminEmail}'...`);
  const existingAdmin = await masterPrisma.superAdmin.findUnique({
    where: { email: superAdminEmail }
  });

  const passwordHash = await bcrypt.hash(superAdminPassword, 12);

  if (existingAdmin) {
    await masterPrisma.superAdmin.update({
      where: { email: superAdminEmail },
      data: {
        passwordHash,
        name: superAdminName,
        role: 'SUPER_ADMIN',
        isActive: true,
        lastLoginAt: null
      }
    });
    console.log(`[Clean] Updated existing Super Admin credentials.`);
  } else {
    await masterPrisma.superAdmin.create({
      data: {
        email: superAdminEmail,
        passwordHash,
        name: superAdminName,
        role: 'SUPER_ADMIN',
        isActive: true
      }
    });
    console.log(`[Clean] Created fresh Super Admin.`);
  }

  // 4. Verification summary
  const [
    superAdminCount,
    companyCount,
    userCount,
    projectCount,
    customerCount,
    contractorCount,
    supplierCount,
    itemCount,
    employeeCount,
    auditLogCount
  ] = await Promise.all([
    masterPrisma.superAdmin.count(),
    masterPrisma.company.count(),
    masterPrisma.user.count(),
    masterPrisma.project.count(),
    masterPrisma.customer.count(),
    masterPrisma.contractor.count(),
    masterPrisma.supplier.count(),
    masterPrisma.item.count(),
    masterPrisma.employee.count(),
    masterPrisma.auditLog.count()
  ]);

  console.log('------------------------------------------------------------');
  console.log('  DATABASE CLEAN SUMMARY:');
  console.log('------------------------------------------------------------');
  console.log(`  Super Admins : ${superAdminCount} (Email: ${superAdminEmail})`);
  console.log(`  Companies    : ${companyCount}`);
  console.log(`  Users        : ${userCount}`);
  console.log(`  Projects     : ${projectCount}`);
  console.log(`  Customers    : ${customerCount}`);
  console.log(`  Contractors  : ${contractorCount}`);
  console.log(`  Suppliers    : ${supplierCount}`);
  console.log(`  Items        : ${itemCount}`);
  console.log(`  Employees    : ${employeeCount}`);
  console.log(`  Audit Logs   : ${auditLogCount}`);
  console.log('------------------------------------------------------------');
  console.log('  CLEAN COMPLETE. Only Super Admin remains in the database.');
  console.log('============================================================');
}

cleanDatabaseKeepSuperAdmin()
  .catch((err) => {
    console.error('[Clean] Fatal Error:', err);
    process.exit(1);
  })
  .finally(async () => {
    await disconnectMaster();
  });

