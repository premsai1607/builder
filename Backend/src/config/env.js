import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { z } from 'zod';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config();

const envSchema = z.object({
  PORT: z
    .union([z.string(), z.number()])
    .default(5000)
    .transform((val) => {
      if (typeof val === 'number') return val;
      return /^\d+$/.test(val) ? Number(val) : val;
    }),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),

  // PostgreSQL Cluster defaults
  PG_HOST: z.string().default('localhost'),
  PG_PORT: z.coerce.number().default(5432),
  PG_USER: z.string().default('postgres'),
  PG_PASSWORD: z.string().default('postgres'),

  // Single Database URL (fallback to MASTER_DATABASE_URL if set)
  DATABASE_URL: z.string().default(() => process.env.DATABASE_URL || process.env.MASTER_DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/builder?schema=public'),

  // JWT
  MASTER_JWT_SECRET: z.string().min(16, 'MASTER_JWT_SECRET must be at least 16 characters'),
  TENANT_JWT_SECRET: z.string().min(16, 'TENANT_JWT_SECRET must be at least 16 characters'),
  JWT_EXPIRES_IN: z.string().default('24h'),

  // Tenant Connection Pool
  MAX_CACHED_TENANT_CLIENTS: z.coerce.number().default(50),
  TENANT_IDLE_TIMEOUT_MS: z.coerce.number().default(600000),

  // CORS
  CORS_ORIGIN: z.string().default('*'),

  // Initial Seed
  INITIAL_SUPER_ADMIN_EMAIL: z.string().email().default('superadmin@platform.com'),
  INITIAL_SUPER_ADMIN_PASSWORD: z.string().min(8).default('SuperAdmin@Secure123!'),
  INITIAL_SUPER_ADMIN_NAME: z.string().default('Platform Administrator')
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment variables:', parsed.error.format());
  process.exit(1);
}

export const env = parsed.data;
