import { z } from 'zod';

export const createAdminSchema = z.object({
  body: z.object({
    name: z.string().min(2, 'Name must be at least 2 characters').max(100),
    email: z.string().email('Valid email address is required'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    role: z.enum(['SUPER_ADMIN', 'OPERATOR', 'AUDITOR']).default('SUPER_ADMIN'),
    isActive: z.boolean().default(true)
  })
});

export const updateAdminSchema = z.object({
  params: z.object({
    id: z.string().min(1)
  }),
  body: z.object({
    name: z.string().min(2, 'Name must be at least 2 characters').max(100).optional(),
    email: z.string().email('Valid email address is required').optional(),
    password: z.string().min(8, 'Password must be at least 8 characters').optional(),
    role: z.enum(['SUPER_ADMIN', 'OPERATOR', 'AUDITOR']).optional(),
    isActive: z.boolean().optional()
  })
});

export const listAdminsQuerySchema = z.object({
  query: z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(20),
    search: z.string().optional(),
    role: z.enum(['SUPER_ADMIN', 'OPERATOR', 'AUDITOR']).optional(),
    isActive: z
      .string()
      .optional()
      .transform((val) => {
        if (val === 'true') return true;
        if (val === 'false') return false;
        return undefined;
      })
  })
});

export const adminIdParamSchema = z.object({
  params: z.object({
    id: z.string().min(1)
  })
});
