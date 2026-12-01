import bcrypt from 'bcryptjs';
import { masterPrisma, disconnectMaster } from '../database/masterClient.js';
import { seedMasterAdmin } from './seedMaster.js';
import { formatTenantDbName, provisionTenantDatabase } from '../database/provisioner.js';
import { COMPANY_STATUS } from '../config/constants.js';
import { env } from '../config/env.js';

const MVSC_COMPANY = {
  name: process.env.SEED_MVSC_NAME || 'MVSC',
  slug: (process.env.SEED_MVSC_SLUG || 'mvsc').toLowerCase().trim(),
  description: 'MVSC Organization',
  adminEmail: (process.env.SEED_MVSC_ADMIN_EMAIL || 'admin@mvsc.com').toLowerCase().trim(),
  adminPassword: process.env.SEED_MVSC_ADMIN_PASSWORD || 'Mvsc@2026',
  adminFirstName: process.env.SEED_MVSC_ADMIN_FIRST_NAME || 'MVSC',
  adminLastName: process.env.SEED_MVSC_ADMIN_LAST_NAME || 'Admin',
  memberEmail: (process.env.SEED_MVSC_USER_EMAIL || 'user@mvsc.com').toLowerCase().trim(),
  memberPassword: process.env.SEED_MVSC_USER_PASSWORD || 'Mvsc@2026',
  plan: 'PROFESSIONAL',
  maxUsers: 100
};

export async function seedAll() {
  // 1. Seed Super Admin
  await seedMasterAdmin();

  // 2. Seed MVSC Company + Company Admin
  let company = await masterPrisma.company.findUnique({
    where: { slug: MVSC_COMPANY.slug }
  });

  if (!company) {
    console.log(`[Seed] Creating company '${MVSC_COMPANY.name}' (slug: '${MVSC_COMPANY.slug}')...`);
    const created = await masterPrisma.company.create({
      data: {
        name: MVSC_COMPANY.name,
        slug: MVSC_COMPANY.slug,
        description: MVSC_COMPANY.description,
        status: COMPANY_STATUS.PROVISIONING,
        dbHost: env.PG_HOST,
        dbPort: env.PG_PORT,
        dbName: formatTenantDbName(MVSC_COMPANY.slug),
        dbUser: env.PG_USER,
        dbPassword: env.PG_PASSWORD,
        dbSsl: false,
        adminEmail: MVSC_COMPANY.adminEmail,
        plan: MVSC_COMPANY.plan,
        maxUsers: MVSC_COMPANY.maxUsers
      }
    });

    await provisionTenantDatabase({
      companyId: created.id,
      slug: MVSC_COMPANY.slug,
      adminEmail: MVSC_COMPANY.adminEmail,
      adminPassword: MVSC_COMPANY.adminPassword,
      adminFirstName: MVSC_COMPANY.adminFirstName,
      adminLastName: MVSC_COMPANY.adminLastName
    });

    company = await masterPrisma.company.update({
      where: { id: created.id },
      data: { status: COMPANY_STATUS.ACTIVE }
    });
    console.log(`[Seed] Company '${company.slug}' activated (ID: ${company.id}).`);
  } else {
    console.log(`[Seed] Company '${company.slug}' already exists (ID: ${company.id}).`);
    const existingAdmin = await masterPrisma.user.findFirst({
      where: { tenantId: company.id, email: MVSC_COMPANY.adminEmail }
    });
    if (!existingAdmin) {
      await provisionTenantDatabase({
        companyId: company.id,
        slug: MVSC_COMPANY.slug,
        adminEmail: MVSC_COMPANY.adminEmail,
        adminPassword: MVSC_COMPANY.adminPassword,
        adminFirstName: MVSC_COMPANY.adminFirstName,
        adminLastName: MVSC_COMPANY.adminLastName
      });
    }
  }

  // 3. Seed MVSC Member User (if not present)
  const existingMember = await masterPrisma.user.findFirst({
    where: { tenantId: company.id, email: MVSC_COMPANY.memberEmail }
  });

  if (!existingMember) {
    const passwordHash = await bcrypt.hash(MVSC_COMPANY.memberPassword, 12);
    await masterPrisma.user.create({
      data: {
        tenantId: company.id,
        email: MVSC_COMPANY.memberEmail,
        passwordHash,
        firstName: 'MVSC',
        lastName: 'User',
        role: 'MEMBER',
        status: 'ACTIVE'
      }
    });
    console.log(`[Seed] Created MVSC member user '${MVSC_COMPANY.memberEmail}'.`);
  } else {
    console.log(`[Seed] MVSC member user '${MVSC_COMPANY.memberEmail}' already exists.`);
  }

  console.log('\n[Seed] Summary:');
  console.log(`  - Super Admin: ${env.INITIAL_SUPER_ADMIN_EMAIL} / ${env.INITIAL_SUPER_ADMIN_PASSWORD}`);
  console.log(`  - MVSC Admin:  ${MVSC_COMPANY.adminEmail} / ${MVSC_COMPANY.adminPassword} (slug: ${MVSC_COMPANY.slug})`);
  console.log(`  - MVSC User:   ${MVSC_COMPANY.memberEmail} / ${MVSC_COMPANY.memberPassword} (slug: ${MVSC_COMPANY.slug})`);
}

if (process.argv[1]?.endsWith('seed.js')) {
  seedAll()
    .catch((err) => {
      console.error('[Seed] Error:', err);
      process.exit(1);
    })
    .finally(async () => {
      await disconnectMaster();
    });
}
