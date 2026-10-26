import { PrismaClient } from '@prisma/client-master';
import { env } from '../config/env.js';

let prismaInstance = null;

export function getMasterClient() {
  if (!prismaInstance) {
    prismaInstance = new PrismaClient({
      datasources: {
        db: {
          url: env.MASTER_DATABASE_URL
        }
      },
      log: env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error']
    });
  }
  return prismaInstance;
}

export const masterPrisma = getMasterClient();

export async function disconnectMaster() {
  if (prismaInstance) {
    await prismaInstance.$disconnect();
    prismaInstance = null;
  }
}
