import pg from 'pg';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { env } from '../config/env.js';
import { TENANT_SCHEMA_SQL } from './tenantSchemaSql.js';
import { BadRequestError } from '../errors/index.js';

const { Client } = pg;

/**
 * Creates a maintenance connection to the postgres root database
 */
function getRootClient() {
  return new Client({
    host: env.PG_HOST,
    port: env.PG_PORT,
    user: env.PG_USER,
    password: env.PG_PASSWORD,
    database: 'postgres'
  });
}

/**
 * Validates and formats the database name safely
 */
export function formatTenantDbName(slug) {
  const sanitized = slug.toLowerCase().replace(/[^a-z0-9_]/g, '_');
  if (!sanitized) {
    throw new BadRequestError('Invalid company slug for database naming');
  }
  return `tenant_${sanitized}`;
}

/**
 * Builds the PostgreSQL connection string for a given database
 */
export function buildDatabaseUrl({ host, port, user, password, dbName, ssl = false }) {
  const encodedUser = encodeURIComponent(user);
  const encodedPassword = encodeURIComponent(password);
  const sslParam = ssl ? '?sslmode=require' : '';
  return `postgresql://${encodedUser}:${encodedPassword}@${host}:${port}/${dbName}${sslParam}`;
}

/**
 * Provisions a new company database:
 * 1. Creates physical PostgreSQL database
 * 2. Applies the tenant schema (tables, enums, indices, FKs)
 * 3. Creates initial Company Administrator
 * 4. Rolls back on error
 */
export async function provisionTenantDatabase({
  slug,
  adminEmail,
  adminPassword,
  adminFirstName = 'Company',
  adminLastName = 'Admin',
  customDbName = null,
  dbHost = env.PG_HOST,
  dbPort = env.PG_PORT,
  dbUser = env.PG_USER,
  dbPassword = env.PG_PASSWORD,
  dbSsl = false
}) {
  const dbName = customDbName || formatTenantDbName(slug);
  const rootClient = getRootClient();

  try {
    await rootClient.connect();

    // Check if database already exists
    const checkRes = await rootClient.query('SELECT 1 FROM pg_database WHERE datname = $1', [dbName]);
    if (checkRes.rows.length > 0) {
      throw new BadRequestError(`Database '${dbName}' already exists in PostgreSQL cluster.`);
    }

    // Safely create the new database
    // PostgreSQL database identifiers cannot be parameterized directly in CREATE DATABASE,
    // so we validate dbName strictly to [a-zA-Z0-9_] before injecting with quotes.
    if (!/^[a-zA-Z0-9_]+$/.test(dbName)) {
      throw new BadRequestError(`Invalid database identifier: ${dbName}`);
    }

    console.log(`[Provisioner] Creating database "${dbName}"...`);
    await rootClient.query(`CREATE DATABASE "${dbName}" WITH ENCODING 'UTF8' TEMPLATE template1;`);
    console.log(`[Provisioner] Database "${dbName}" created successfully.`);
  } finally {
    await rootClient.end().catch(() => {});
  }

  // Connect to the newly created database to configure schema & seed admin
  const tenantClient = new Client({
    host: dbHost,
    port: dbPort,
    user: dbUser,
    password: dbPassword,
    database: dbName,
    ssl: dbSsl ? { rejectUnauthorized: false } : false
  });

  try {
    await tenantClient.connect();
    console.log(`[Provisioner] Initializing schema for "${dbName}"...`);

    // Execute schema DDL within a transaction
    await tenantClient.query('BEGIN');
    await tenantClient.query(TENANT_SCHEMA_SQL);

    // Create initial admin user
    const passwordHash = await bcrypt.hash(adminPassword, 12);
    const adminId = crypto.randomUUID();

    const insertAdminSql = `
      INSERT INTO "users" (
        "id", "email", "passwordHash", "firstName", "lastName", "role", "status", "createdAt", "updatedAt"
      ) VALUES ($1, $2, $3, $4, $5, 'COMPANY_ADMIN', 'ACTIVE', NOW(), NOW())
      RETURNING "id", "email", "firstName", "lastName", "role", "status";
    `;

    const adminRes = await tenantClient.query(insertAdminSql, [
      adminId,
      adminEmail.toLowerCase().trim(),
      passwordHash,
      adminFirstName,
      adminLastName
    ]);

    // Create initial audit log entry
    const auditId = crypto.randomUUID();
    const insertAuditSql = `
      INSERT INTO "tenant_audit_logs" (
        "id", "userId", "action", "resource", "recordId", "metadata", "createdAt"
      ) VALUES ($1, $2, 'COMPANY_PROVISIONED', 'SYSTEM', $3, $4, NOW());
    `;
    await tenantClient.query(insertAuditSql, [
      auditId,
      adminId,
      adminId,
      JSON.stringify({ note: 'Initial tenant database provisioned' })
    ]);

    await tenantClient.query('COMMIT');
    console.log(`[Provisioner] Tenant database "${dbName}" initialized and seeded successfully.`);

    return {
      dbName,
      dbHost,
      dbPort,
      dbUser,
      dbPassword,
      dbSsl,
      adminUser: adminRes.rows[0]
    };
  } catch (err) {
    console.error(`[Provisioner] Error initializing schema on "${dbName}":`, err.message);

    // Attempt rollback: Drop partial database
    try {
      await tenantClient.query('ROLLBACK').catch(() => {});
      await tenantClient.end().catch(() => {});
    } catch (_) {}

    await dropTenantDatabase(dbName).catch((dropErr) => {
      console.error(`[Provisioner] Failed to drop partial database "${dbName}":`, dropErr.message);
    });

    throw new Error(`Tenant provisioning failed: ${err.message}`);
  } finally {
    await tenantClient.end().catch(() => {});
  }
}

/**
 * Drops a tenant database (with FORCE to terminate open connections)
 */
export async function dropTenantDatabase(dbName) {
  if (!/^[a-zA-Z0-9_]+$/.test(dbName)) {
    throw new BadRequestError(`Invalid database identifier: ${dbName}`);
  }

  // Prevent dropping system or master databases
  const protectedDbs = ['postgres', 'multi_tenant_master', 'template0', 'template1'];
  if (protectedDbs.includes(dbName.toLowerCase())) {
    throw new BadRequestError(`Cannot drop protected database: ${dbName}`);
  }

  const rootClient = getRootClient();
  try {
    await rootClient.connect();
    console.log(`[Provisioner] Terminating connections and dropping database "${dbName}"...`);
    // PostgreSQL 13+ supports DROP DATABASE ... WITH (FORCE)
    await rootClient.query(`DROP DATABASE IF EXISTS "${dbName}" WITH (FORCE);`);
    console.log(`[Provisioner] Database "${dbName}" dropped.`);
  } finally {
    await rootClient.end().catch(() => {});
  }
}
