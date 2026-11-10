import { PrismaClient } from '@prisma/client';
import { env } from '../config/env.js';

let prismaInstance = null;

export function getMasterClient() {
  if (!prismaInstance) {
    const dbUrl = env.DATABASE_URL || env.MASTER_DATABASE_URL;
    prismaInstance = new PrismaClient({
      datasources: {
        db: {
          url: dbUrl
        }
      },
      log: env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error']
    });
  }
  return prismaInstance;
}

export const prisma = getMasterClient();
export const masterPrisma = prisma;

export async function disconnectMaster() {
  if (prismaInstance) {
    await prismaInstance.$disconnect();
    prismaInstance = null;
  }
}
