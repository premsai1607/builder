import pg from 'pg';
import { masterPrisma, disconnectMaster } from '../database/masterClient.js';
import { TENANT_SCHEMA_SQL } from '../database/tenantSchemaSql.js';

const { Client } = pg;

export async function migrateAllTenants() {
  console.log('[Migrator] Fetching registered companies from Master Database...');
  const companies = await masterPrisma.company.findMany({
    where: {
      status: { in: ['ACTIVE', 'SUSPENDED'] }
    },
    orderBy: { createdAt: 'asc' }
  });

  console.log(`[Migrator] Found ${companies.length} company databases to migrate.`);

  const results = {
    successful: [],
    failed: []
  };

  for (const company of companies) {
    console.log(`[Migrator] Migrating tenant '${company.slug}' (DB: ${company.dbName})...`);

    const client = new Client({
      host: company.dbHost,
      port: company.dbPort,
      user: company.dbUser,
      password: company.dbPassword,
      database: company.dbName,
      ssl: company.dbSsl ? { rejectUnauthorized: false } : false
    });

    try {
      await client.connect();
      await client.query('BEGIN');
      await client.query(TENANT_SCHEMA_SQL);
      await client.query('COMMIT');

      console.log(`[Migrator] Successfully migrated '${company.slug}'.`);
      results.successful.push(company.slug);
    } catch (err) {
      await client.query('ROLLBACK').catch(() => {});
      console.error(`[Migrator] Failed to migrate '${company.slug}':`, err.message);
      results.failed.push({ slug: company.slug, error: err.message });
    } finally {
      await client.end().catch(() => {});
    }
  }

  console.log('\n[Migrator] Migration Summary:');
  console.log(`  - Total: ${companies.length}`);
  console.log(`  - Successful: ${results.successful.length}`);
  console.log(`  - Failed: ${results.failed.length}`);

  return results;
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
