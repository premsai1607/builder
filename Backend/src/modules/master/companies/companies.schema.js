import { z } from 'zod';
import { RESERVED_SLUGS } from '../../../config/constants.js';

const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const createCompanySchema = z.object({
  body: z.object({
    name: z.string().min(2, 'Company name must be at least 2 characters').max(100),
    slug: z
      .string()
      .min(2, 'Slug must be at least 2 characters')
      .max(50, 'Slug must be at most 50 characters')
      .toLowerCase()
      .regex(slugRegex, 'Slug must contain only lowercase letters, numbers, and single hyphens')
      .refine((val) => !RESERVED_SLUGS.has(val), {
        message: 'This company slug is reserved for system use'
      }),
    description: z.string().max(500).optional(),
    adminEmail: z.string().email('Valid company administrator email is required'),
    adminPassword: z.string().min(8, 'Administrator password must be at least 8 characters'),
    adminFirstName: z.string().min(1).default('Company'),
    adminLastName: z.string().min(1).default('Admin'),
    plan: z.enum(['STARTER', 'PROFESSIONAL', 'ENTERPRISE']).default('STARTER'),
    maxUsers: z.coerce.number().int().positive().default(50),
    // Optional custom connection overrides for enterprise isolation
    customDbHost: z.string().optional(),
    customDbPort: z.coerce.number().optional(),
    customDbUser: z.string().optional(),
    customDbPassword: z.string().optional(),
    customDbSsl: z.boolean().default(false)
  })
});

export const updateCompanySchema = z.object({
  params: z.object({
    idOrSlug: z.string().min(1)
  }),
  body: z.object({
    name: z.string().min(2).max(100).optional(),
    description: z.string().max(500).nullable().optional(),
    adminEmail: z.string().email().optional(),
    plan: z.enum(['STARTER', 'PROFESSIONAL', 'ENTERPRISE']).optional(),
    maxUsers: z.coerce.number().int().positive().optional()
  })
});

export const suspendCompanySchema = z.object({
  params: z.object({
    idOrSlug: z.string().min(1)
  }),
  body: z.object({
    reason: z.string().max(500).default('Administrative suspension')
  })
});

export const companyIdOrSlugParamSchema = z.object({
  params: z.object({
    idOrSlug: z.string().min(1)
  })
});

export const listCompaniesQuerySchema = z.object({
  query: z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(20),
    search: z.string().optional(),
    status: z.enum(['ACTIVE', 'SUSPENDED', 'PROVISIONING', 'FAILED', 'DEACTIVATED']).optional()
  })
});

export const deleteCompanySchema = z.object({
  params: z.object({
    idOrSlug: z.string().min(1)
  }),
  query: z.object({
    dropDatabase: z.enum(['true', 'false']).default('false')
  })
});

export const listTenantAdminsSchema = z.object({
  params: z.object({
    idOrSlug: z.string().min(1)
  })
});

export const resetTenantAdminPasswordSchema = z.object({
  params: z.object({
    idOrSlug: z.string().min(1),
    userId: z.string().min(1).optional()
  }),
  body: z.object({
    password: z.string().min(8, 'Password must be at least 8 characters'),
    userId: z.string().optional()
  })
});

