import { Router } from 'express';
import { validate } from '../../middleware/validate.js';
import { requireSuperAdminAuth, requireSuperAdminRole } from '../../middleware/masterAuth.js';
import * as masterAuthController from './auth/masterAuth.controller.js';
import * as masterAuthSchemas from './auth/masterAuth.schema.js';
import * as companiesController from './companies/companies.controller.js';
import * as companiesSchemas from './companies/companies.schema.js';
import * as auditController from './audit/audit.controller.js';
import * as adminsController from './admins/admins.controller.js';
import * as adminsSchemas from './admins/admins.schema.js';

import { masterPrisma } from '../../database/masterClient.js';

const router = Router();

// ---------------- Public Master Auth & Discovery Routes ----------------
router.post(
  '/auth/login',
  validate(masterAuthSchemas.loginSchema),
  masterAuthController.login
);

// Public route for tenants to discover active company slugs for login
router.get('/public/companies', async (req, res, next) => {
  try {
    const companies = await masterPrisma.company.findMany({
      where: { status: 'ACTIVE' },
      select: { id: true, name: true, slug: true, status: true, plan: true },
      orderBy: { name: 'asc' }
    });
    res.status(200).json({ success: true, data: { items: companies } });
  } catch (err) {
    next(err);
  }
});

// ---------------- Protected Super Admin Routes ----------------
router.use(requireSuperAdminAuth);

// Profile
router.get('/auth/me', masterAuthController.getProfile);
router.post(
  '/auth/change-password',
  validate(masterAuthSchemas.changePasswordSchema),
  masterAuthController.changePassword
);

// ---------------- Super Admin Management (CRUD) ----------------
router.post(
  '/admins',
  requireSuperAdminRole('SUPER_ADMIN'),
  validate(adminsSchemas.createAdminSchema),
  adminsController.createAdmin
);

router.get(
  '/admins',
  validate(adminsSchemas.listAdminsQuerySchema),
  adminsController.listAdmins
);

router.get(
  '/admins/:id',
  validate(adminsSchemas.adminIdParamSchema),
  adminsController.getAdmin
);

router.patch(
  '/admins/:id',
  requireSuperAdminRole('SUPER_ADMIN'),
  validate(adminsSchemas.updateAdminSchema),
  adminsController.updateAdmin
);

router.delete(
  '/admins/:id',
  requireSuperAdminRole('SUPER_ADMIN'),
  validate(adminsSchemas.adminIdParamSchema),
  adminsController.deleteAdmin
);

// Company Management
router.post(
  '/companies',
  requireSuperAdminRole('SUPER_ADMIN'),
  validate(companiesSchemas.createCompanySchema),
  companiesController.createCompany
);

router.get(
  '/companies',
  validate(companiesSchemas.listCompaniesQuerySchema),
  companiesController.listCompanies
);

router.get(
  '/companies/:idOrSlug',
  validate(companiesSchemas.companyIdOrSlugParamSchema),
  companiesController.getCompany
);

router.patch(
  '/companies/:idOrSlug',
  requireSuperAdminRole('SUPER_ADMIN', 'OPERATOR'),
  validate(companiesSchemas.updateCompanySchema),
  companiesController.updateCompany
);

router.post(
  '/companies/:idOrSlug/suspend',
  requireSuperAdminRole('SUPER_ADMIN', 'OPERATOR'),
  validate(companiesSchemas.suspendCompanySchema),
  companiesController.suspendCompany
);

router.post(
  '/companies/:idOrSlug/activate',
  requireSuperAdminRole('SUPER_ADMIN', 'OPERATOR'),
  validate(companiesSchemas.companyIdOrSlugParamSchema),
  companiesController.activateCompany
);

router.delete(
  '/companies/:idOrSlug',
  requireSuperAdminRole('SUPER_ADMIN'),
  validate(companiesSchemas.deleteCompanySchema),
  companiesController.deleteCompany
);

// ---------------- Tenant Admins & Password Management ----------------
router.get(
  '/companies/:idOrSlug/admins',
  validate(companiesSchemas.listTenantAdminsSchema),
  companiesController.listTenantAdmins
);

router.post(
  '/companies/:idOrSlug/admins/password',
  requireSuperAdminRole('SUPER_ADMIN', 'OPERATOR'),
  validate(companiesSchemas.resetTenantAdminPasswordSchema),
  companiesController.resetTenantAdminPassword
);

router.post(
  '/companies/:idOrSlug/admins/:userId/password',
  requireSuperAdminRole('SUPER_ADMIN', 'OPERATOR'),
  validate(companiesSchemas.resetTenantAdminPasswordSchema),
  companiesController.resetTenantAdminPassword
);

// Audit Logs
router.get('/audit-logs', auditController.listLogs);

export default router;
