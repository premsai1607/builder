import { z } from 'zod';

export const createUserSchema = z.object({
  body: z.object({
    email: z.string().email('Valid email is required'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    firstName: z.string().min(1, 'First name is required').max(50),
    lastName: z.string().min(1, 'Last name is required').max(50),
    role: z.enum(['COMPANY_ADMIN', 'MANAGER', 'MEMBER', 'VIEWER']).default('MEMBER'),
    departmentId: z.string().uuid().nullable().optional(),
    phoneNumber: z.string().max(20).optional()
  })
});

export const updateUserSchema = z.object({
  params: z.object({
    id: z.string().min(1)
  }),
  body: z.object({
    firstName: z.string().min(1).max(50).optional(),
    lastName: z.string().min(1).max(50).optional(),
    role: z.enum(['COMPANY_ADMIN', 'MANAGER', 'MEMBER', 'VIEWER']).optional(),
    status: z.enum(['ACTIVE', 'INACTIVE', 'INVITED']).optional(),
    departmentId: z.string().uuid().nullable().optional(),
    phoneNumber: z.string().max(20).nullable().optional()
  })
});

export const userIdParamSchema = z.object({
  params: z.object({
    id: z.string().min(1)
  })
});

export const listUsersQuerySchema = z.object({
  query: z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(20),
    search: z.string().optional(),
    role: z.enum(['COMPANY_ADMIN', 'MANAGER', 'MEMBER', 'VIEWER']).optional(),
    status: z.enum(['ACTIVE', 'INACTIVE', 'INVITED']).optional(),
    departmentId: z.string().optional()
  })
});
