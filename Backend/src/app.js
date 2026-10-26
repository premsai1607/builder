import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';
import { requestLogger } from './middleware/requestLogger.js';
import { errorHandler } from './middleware/errorHandler.js';
import { masterPrisma } from './database/masterClient.js';
import { tenantPool } from './database/tenantManager.js';
import { NotFoundError } from './errors/index.js';

import masterRoutes from './modules/master/master.routes.js';
import tenantRoutes from './modules/tenant/tenant.routes.js';

export function createApp() {
  const app = express();

  // Security headers
  app.use(helmet());

  // CORS configuration
  app.use(
    cors({
      origin: env.CORS_ORIGIN === '*' ? true : env.CORS_ORIGIN.split(','),
      credentials: true,
      allowedHeaders: [
        'Content-Type',
        'Authorization',
        'X-Tenant-Slug',
        'X-Company-Slug',
        'X-Requested-With'
      ]
    })
  );

  // Body parsers
  app.use(express.json({ limit: '5mb' }));
  app.use(express.urlencoded({ extended: true, limit: '5mb' }));

  // Request logger
  app.use(requestLogger);

  // Base Health Check
  app.get('/health', (req, res) => {
    res.status(200).json({
      status: 'OK',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: env.NODE_ENV
    });
  });

  // Deep Master Database Health Check
  app.get('/health/master', async (req, res) => {
    try {
      const start = Date.now();
      await masterPrisma.$queryRaw`SELECT 1`;
      const latencyMs = Date.now() - start;
      const totalCompanies = await masterPrisma.company.count();

      res.status(200).json({
        status: 'UP',
        database: 'Master Database',
        latencyMs,
        activeTenants: totalCompanies
      });
    } catch (err) {
      res.status(503).json({
        status: 'DOWN',
        database: 'Master Database',
        error: err.message
      });
    }
  });

  // Tenant Connection Health Check
  app.get('/health/tenant/:slug', async (req, res) => {
    const health = await tenantPool.checkTenantHealth(req.params.slug);
    const statusCode = health.status === 'HEALTHY' ? 200 : 503;
    res.status(statusCode).json(health);
  });

  // API Routes
  app.use('/api/v1/master', masterRoutes);
  app.use('/api/v1/tenant', tenantRoutes);

  // 404 Route Handler
  app.use((req, res, next) => {
    next(new NotFoundError(`Cannot ${req.method} ${req.originalUrl}`));
  });

  // Centralized Error Handler
  app.use(errorHandler);

  return app;
}
