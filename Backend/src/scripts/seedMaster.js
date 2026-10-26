import bcrypt from 'bcryptjs';
import { masterPrisma, disconnectMaster } from '../database/masterClient.js';
import { env } from '../config/env.js';

export async function seedMasterAdmin() {
  const email = env.INITIAL_SUPER_ADMIN_EMAIL.toLowerCase().trim();
  console.log(`[Seed] Checking for existing Super Admin with email '${email}'...`);

  const existing = await masterPrisma.superAdmin.findUnique({
    where: { email }
  });

  if (existing) {
    console.log(`[Seed] Super Admin '${email}' already exists (ID: ${existing.id}).`);
    return existing;
  }

  const passwordHash = await bcrypt.hash(env.INITIAL_SUPER_ADMIN_PASSWORD, 12);

  const admin = await masterPrisma.superAdmin.create({
    data: {
      email,
      passwordHash,
      name: env.INITIAL_SUPER_ADMIN_NAME,
      role: 'SUPER_ADMIN',
      isActive: true
    }
  });

  console.log(`[Seed] Successfully seeded initial Super Admin:`);
  console.log(`  - ID: ${admin.id}`);
  console.log(`  - Email: ${admin.email}`);
  console.log(`  - Role: ${admin.role}`);

  return admin;
}

// If run directly via command line
if (process.argv[1]?.endsWith('seedMaster.js')) {
  seedMasterAdmin()
    .catch((err) => {
      console.error('[Seed] Error seeding master admin:', err);
      process.exit(1);
    })
    .finally(async () => {
      await disconnectMaster();
    });
}
