import { PrismaClient as PrismaClientTenant } from '@prisma/client-tenant';
import { masterPrisma } from './masterClient.js';
import { buildDatabaseUrl } from './provisioner.js';
import { env } from '../config/env.js';
import { COMPANY_STATUS } from '../config/constants.js';
import { NotFoundError, ForbiddenError, AppError } from '../errors/index.js';

class TenantConnectionPoolManager {
  constructor() {
    /**
     * Map of slug -> { client: PrismaClientTenant, lastAccessed: number, dbName: string }
     */
    this.clients = new Map();
    this.maxClients = env.MAX_CACHED_TENANT_CLIENTS;
    this.idleTimeoutMs = env.TENANT_IDLE_TIMEOUT_MS;

    // Periodic cleanup of idle connections every 2 minutes
    this.cleanupInterval = setInterval(() => {
      this.evictIdleClients();
    }, 120000);

    // Prevent interval from keeping the process alive
    if (this.cleanupInterval.unref) {
      this.cleanupInterval.unref();
    }
  }

  /**
   * Retrieves or instantiates a PrismaClient for a specific tenant slug
   */
  async getClient(slug) {
    const normalizedSlug = slug.toLowerCase().trim();

    // Check if client is already cached
    const cached = this.clients.get(normalizedSlug);
    if (cached) {
      cached.lastAccessed = Date.now();
      return cached.client;
    }

    // Lookup company in Master Database
    const company = await masterPrisma.company.findUnique({
      where: { slug: normalizedSlug }
    });

    if (!company) {
      throw new NotFoundError(`Tenant company '${normalizedSlug}' does not exist.`);
    }

    // Verify company status
    if (company.status === COMPANY_STATUS.SUSPENDED) {
      throw new ForbiddenError(
        `Company account '${company.name}' is currently suspended. ${company.suspendedReason ? `Reason: ${company.suspendedReason}` : 'Please contact support.'}`
      );
    }

    if (company.status === COMPANY_STATUS.PROVISIONING) {
      throw new AppError(`Company '${company.name}' is still undergoing database provisioning. Please retry shortly.`, 423);
    }

    if (company.status !== COMPANY_STATUS.ACTIVE) {
      throw new ForbiddenError(`Company '${company.name}' is not active (Status: ${company.status}).`);
    }

    // Evict oldest client if pool capacity reached
    if (this.clients.size >= this.maxClients) {
      await this.evictOldestClient();
    }

    // Build tenant connection string
    const connectionUrl = buildDatabaseUrl({
      host: company.dbHost,
      port: company.dbPort,
      user: company.dbUser,
      password: company.dbPassword,
      dbName: company.dbName,
      ssl: company.dbSsl
    });

    // Create new PrismaClient for this tenant
    const client = new PrismaClientTenant({
      datasources: {
        db: {
          url: connectionUrl
        }
      },
      log: env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error']
    });

    // Test connection with a lightweight query
    try {
      await client.$queryRaw`SELECT 1`;
    } catch (err) {
      await client.$disconnect().catch(() => {});
      throw new AppError(`Failed to establish connection to tenant database: ${err.message}`, 503);
    }

    this.clients.set(normalizedSlug, {
      client,
      lastAccessed: Date.now(),
      dbName: company.dbName
    });

    console.log(`[TenantPool] Cached client created for tenant '${normalizedSlug}' (Pool size: ${this.clients.size})`);
    return client;
  }

  /**
   * Invalidates and disconnects a cached tenant client (e.g. on suspension, deletion, config change)
   */
  async invalidateTenant(slug) {
    const normalizedSlug = slug.toLowerCase().trim();
    const entry = this.clients.get(normalizedSlug);
    if (entry) {
      try {
        await entry.client.$disconnect();
      } catch (err) {
        console.error(`[TenantPool] Error disconnecting tenant client for '${normalizedSlug}':`, err.message);
      }
      this.clients.delete(normalizedSlug);
      console.log(`[TenantPool] Client invalidated for tenant '${normalizedSlug}' (Pool size: ${this.clients.size})`);
    }
  }

  /**
   * Evicts the least recently used client
   */
  async evictOldestClient() {
    let oldestKey = null;
    let oldestTime = Infinity;

    for (const [key, entry] of this.clients.entries()) {
      if (entry.lastAccessed < oldestTime) {
        oldestTime = entry.lastAccessed;
        oldestKey = key;
      }
    }

    if (oldestKey) {
      console.log(`[TenantPool] Evicting LRU client for tenant '${oldestKey}'`);
      await this.invalidateTenant(oldestKey);
    }
  }

  /**
   * Evicts clients that have been idle longer than the configured timeout
   */
  async evictIdleClients() {
    const now = Date.now();
    for (const [key, entry] of this.clients.entries()) {
      if (now - entry.lastAccessed > this.idleTimeoutMs) {
        console.log(`[TenantPool] Evicting idle client for tenant '${key}'`);
        await this.invalidateTenant(key);
      }
    }
  }

  /**
   * Disconnects all active tenant clients (used for server shutdown)
   */
  async disconnectAll() {
    console.log(`[TenantPool] Disconnecting all ${this.clients.size} cached tenant clients...`);
    clearInterval(this.cleanupInterval);
    const promises = [];
    for (const [slug, entry] of this.clients.entries()) {
      promises.push(
        entry.client.$disconnect().catch((err) => {
          console.error(`[TenantPool] Failed to disconnect tenant '${slug}':`, err.message);
        })
      );
    }
    await Promise.all(promises);
    this.clients.clear();
    console.log('[TenantPool] All tenant clients disconnected.');
  }

  /**
   * Checks the health and connectivity of a tenant database
   */
  async checkTenantHealth(slug) {
    try {
      const client = await this.getClient(slug);
      const start = Date.now();
      await client.$queryRaw`SELECT 1`;
      const latencyMs = Date.now() - start;
      return { status: 'HEALTHY', latencyMs };
    } catch (err) {
      return { status: 'UNHEALTHY', error: err.message };
    }
  }
}

export const tenantPool = new TenantConnectionPoolManager();
