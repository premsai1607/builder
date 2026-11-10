import { Router } from 'express';
import { resolveTenant } from '../../middleware/tenantResolver.js';
import { attachTenantDb } from '../../middleware/tenantDb.js';
import { requireTenantAuth, requireTenantRole } from '../../middleware/tenantAuth.js';
import { validate } from '../../middleware/validate.js';

import * as authController from './auth/tenantAuth.controller.js';
import * as authSchemas from './auth/tenantAuth.schema.js';
import * as userController from './users/users.controller.js';
import * as userSchemas from './users/users.schema.js';
import * as deptController from './departments/departments.controller.js';
import * as projectController from './projects/projects.controller.js';
import * as profileController from './profile/profile.controller.js';
import * as employeeController from './employees/employees.controller.js';
import * as customerController from './customers/customers.controller.js';
import * as assignmentController from './assignments/assignments.controller.js';
import * as supplierController from './suppliers/suppliers.controller.js';
import * as contractorController from './contractors/contractors.controller.js';
import * as itemController from './items/items.controller.js';

const router = Router();

// ---------------- Public Tenant Auth (No Slug Header Required) ----------------
router.post(
  '/auth/login',
  validate(authSchemas.tenantLoginSchema),
  authController.login
);

// Apply tenant resolution & dynamic database attachment to subsequent tenant routes
router.use(resolveTenant);
router.use(attachTenantDb);

// ---------------- Protected Tenant Routes (Requires Tenant JWT) ----------------
router.use(requireTenantAuth);

// Profile
router.get('/auth/me', authController.getProfile);
router.post(
  '/auth/change-password',
  validate(authSchemas.tenantChangePasswordSchema),
  authController.changePassword
);
router.get('/company/profile', profileController.getCompanyProfile);

// User Management (Admin & Manager)
router.post(
  '/users',
  requireTenantRole('COMPANY_ADMIN', 'MANAGER'),
  validate(userSchemas.createUserSchema),
  userController.createUser
);

router.get(
  '/users',
  validate(userSchemas.listUsersQuerySchema),
  userController.listUsers
);

router.get(
  '/users/:id',
  validate(userSchemas.userIdParamSchema),
  userController.getUser
);

router.patch(
  '/users/:id',
  requireTenantRole('COMPANY_ADMIN', 'MANAGER'),
  validate(userSchemas.updateUserSchema),
  userController.updateUser
);

router.delete(
  '/users/:id',
  requireTenantRole('COMPANY_ADMIN'),
  validate(userSchemas.userIdParamSchema),
  userController.deleteUser
);

// Employees (Staff Reg - Exact fields from image)
router.post(
  '/employees',
  requireTenantRole('COMPANY_ADMIN', 'MANAGER'),
  employeeController.createEmployee
);
router.get('/employees', employeeController.listEmployees);
router.get('/employees/:id', employeeController.getEmployee);
router.delete(
  '/employees/:id',
  requireTenantRole('COMPANY_ADMIN', 'MANAGER'),
  employeeController.deleteEmployee
);

// Customers (Exact fields from image)
router.post(
  '/customers',
  requireTenantRole('COMPANY_ADMIN', 'MANAGER'),
  customerController.createCustomer
);
router.get('/customers', customerController.listCustomers);
router.get('/customers/:id', customerController.getCustomer);
router.delete(
  '/customers/:id',
  requireTenantRole('COMPANY_ADMIN', 'MANAGER'),
  customerController.deleteCustomer
);

// Departments
router.post(
  '/departments',
  requireTenantRole('COMPANY_ADMIN'),
  deptController.createDepartment
);
router.get('/departments', deptController.listDepartments);
router.get('/departments/:id', deptController.getDepartment);
router.delete(
  '/departments/:id',
  requireTenantRole('COMPANY_ADMIN'),
  deptController.deleteDepartment
);

// Projects (Exact fields from image)
router.post(
  '/projects',
  requireTenantRole('COMPANY_ADMIN', 'MANAGER'),
  projectController.createProject
);
router.get('/projects', projectController.listProjects);
router.get('/projects/:id', projectController.getProject);
router.patch(
  '/projects/:id',
  requireTenantRole('COMPANY_ADMIN', 'MANAGER'),
  projectController.updateProject
);
router.delete(
  '/projects/:id',
  requireTenantRole('COMPANY_ADMIN'),
  projectController.deleteProject
);

// Assignments (Exact fields from Image 1)
router.post(
  '/assignments',
  requireTenantRole('COMPANY_ADMIN', 'MANAGER'),
  assignmentController.createAssignment
);
router.get('/assignments', assignmentController.listAssignments);
router.get('/assignments/:id', assignmentController.getAssignment);
router.patch(
  '/assignments/:id',
  requireTenantRole('COMPANY_ADMIN', 'MANAGER'),
  assignmentController.updateAssignment
);
router.delete(
  '/assignments/:id',
  requireTenantRole('COMPANY_ADMIN', 'MANAGER'),
  assignmentController.deleteAssignment
);

// Suppliers (Exact fields from Image 2)
router.post(
  '/suppliers',
  requireTenantRole('COMPANY_ADMIN', 'MANAGER'),
  supplierController.createSupplier
);
router.get('/suppliers', supplierController.listSuppliers);
router.get('/suppliers/:id', supplierController.getSupplier);
router.patch(
  '/suppliers/:id',
  requireTenantRole('COMPANY_ADMIN', 'MANAGER'),
  supplierController.updateSupplier
);
router.delete(
  '/suppliers/:id',
  requireTenantRole('COMPANY_ADMIN', 'MANAGER'),
  supplierController.deleteSupplier
);

// Contractors (Exact fields from Image 3)
router.post(
  '/contractors',
  requireTenantRole('COMPANY_ADMIN', 'MANAGER'),
  contractorController.createContractor
);
router.get('/contractors', contractorController.listContractors);
router.get('/contractors/:id', contractorController.getContractor);
router.patch(
  '/contractors/:id',
  requireTenantRole('COMPANY_ADMIN', 'MANAGER'),
  contractorController.updateContractor
);
router.delete(
  '/contractors/:id',
  requireTenantRole('COMPANY_ADMIN', 'MANAGER'),
  contractorController.deleteContractor
);

// Items (Exact fields from Image 4)
router.post(
  '/items',
  requireTenantRole('COMPANY_ADMIN', 'MANAGER'),
  itemController.createItem
);
router.get('/items', itemController.listItems);
router.get('/items/:id', itemController.getItem);
router.patch(
  '/items/:id',
  requireTenantRole('COMPANY_ADMIN', 'MANAGER'),
  itemController.updateItem
);
router.delete(
  '/items/:id',
  requireTenantRole('COMPANY_ADMIN', 'MANAGER'),
  itemController.deleteItem
);

export default router;
