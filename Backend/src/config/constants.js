export const COMPANY_STATUS = {
  ACTIVE: 'ACTIVE',
  SUSPENDED: 'SUSPENDED',
  PROVISIONING: 'PROVISIONING',
  FAILED: 'FAILED',
  DEACTIVATED: 'DEACTIVATED'
};

export const SUPER_ADMIN_ROLE = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  OPERATOR: 'OPERATOR',
  AUDITOR: 'AUDITOR'
};

export const TENANT_ROLE = {
  COMPANY_ADMIN: 'COMPANY_ADMIN',
  MANAGER: 'MANAGER',
  MEMBER: 'MEMBER',
  VIEWER: 'VIEWER'
};

export const RESERVED_SLUGS = new Set([
  'admin',
  'superadmin',
  'master',
  'api',
  'root',
  'system',
  'dashboard',
  'billing',
  'auth',
  'login',
  'public',
  'internal',
  'webhook',
  'static',
  'test'
]);

export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;
