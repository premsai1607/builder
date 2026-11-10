import { createApp } from './app.js';
import { env } from './config/env.js';
import { masterPrisma, disconnectMaster } from './database/masterClient.js';
import { tenantPool } from './database/tenantManager.js';
import { seedMasterAdmin } from './scripts/seedMaster.js';

async function bootstrap() {
  console.log('='.repeat(60));
  console.log('  MULTI-TENANT BACKEND SYSTEM (DATABASE-PER-TENANT)');
  console.log('='.repeat(60));

  // 1. Verify Master Database Connectivity
  try {
    console.log('[Bootstrap] Connecting to Master Database...');
    await masterPrisma.$queryRaw`SELECT 1`;
    console.log('[Bootstrap] Connected to Master Database successfully.');
  } catch (err) {
    console.error('[Bootstrap] Failed to connect to Master Database:', err.message);
    process.exit(1);
  }

  // 2. Ensure Initial Super Admin is seeded
  try {
    await seedMasterAdmin();
  } catch (err) {
    console.error('[Bootstrap] Warning: Could not seed initial Super Admin:', err.message);
  }

  // 3. Create Express App & Start HTTP Server
  const app = createApp();
  const server = app.listen(env.PORT, () => {
    console.log(`[Bootstrap] Server running on http://localhost:${env.PORT} in ${env.NODE_ENV} mode`);
    console.log(`[Bootstrap] Database: ${(env.DATABASE_URL || env.MASTER_DATABASE_URL || '').replace(/:[^:@]+@/, ':***@')}`);
    console.log(`[Bootstrap] Ready to handle Master and Tenant requests.`);
  });

  // 4. Graceful Shutdown Handler
  let isShuttingDown = false;
  async function gracefulShutdown(signal) {
    if (isShuttingDown) return;
    isShuttingDown = true;

    console.log(`\n[Shutdown] Received ${signal}. Closing HTTP server gracefully...`);

    server.close(async () => {
      console.log('[Shutdown] HTTP server closed.');

      try {
        await tenantPool.disconnectAll();
        await disconnectMaster();
        console.log('[Shutdown] All database connection pools drained.');
        process.exit(0);
      } catch (err) {
        console.error('[Shutdown] Error during database shutdown:', err);
        process.exit(1);
      }
    });

    // Force shutdown after 10 seconds timeout
    setTimeout(() => {
      console.error('[Shutdown] Forcefully exiting after timeout.');
      process.exit(1);
    }, 10000).unref();
  }

  process.on('SIGINT', () => gracefulShutdown('SIGINT'));
  process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));

  process.on('uncaughtException', (err) => {
    console.error('[Unhandled] Uncaught Exception:', err);
  });

  process.on('unhandledRejection', (reason) => {
    console.error('[Unhandled] Unhandled Promise Rejection:', reason);
  });
}

bootstrap().catch((err) => {
  console.error('[Bootstrap] Fatal startup error:', err);
  process.exit(1);
});
