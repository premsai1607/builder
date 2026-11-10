import { prisma, disconnectMaster } from '../database/masterClient.js';

export async function migrateAllTenants() {
  console.log('[Migrator] Single Database Multi-Tenant Architecture:');
  console.log('[Migrator] All tenants and superadmins share the unified PostgreSQL database.');
  console.log('[Migrator] Verifying database connectivity and tenant records...');

  const companies = await prisma.company.findMany({
    orderBy: { createdAt: 'asc' }
  });

  console.log(`[Migrator] Found ${companies.length} registered companies in shared database.`);

  for (const company of companies) {
    const userCount = await prisma.user.count({ where: { tenantId: company.id } });
    console.log(`  - Tenant '${company.slug}' (${company.name}): Status=${company.status}, Users=${userCount}`);
  }

  console.log('\n[Migrator] To update schema across the shared database, run: npm run prisma:push');
  return {
    total: companies.length,
    successful: companies.map((c) => c.slug),
    failed: []
  };
}

if (process.argv[1]?.endsWith('migrateAllTenants.js')) {
  migrateAllTenants()
    .catch((err) => {
      console.error('[Migrator] Migration script error:', err);
      process.exit(1);
    })
    .finally(async () => {
      await disconnectMaster();
    });
}
