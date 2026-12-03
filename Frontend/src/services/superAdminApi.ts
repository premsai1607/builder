const API_BASE = import.meta.env.VITE_API_URL
  || (import.meta.env.PROD
    ? ''
    : (typeof window !== 'undefined' && window.location.hostname
      ? `http://${window.location.hostname}:5000`
      : 'http://localhost:5000'));

function buildApiUrl(path: string): URL {
  const base = API_BASE || (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5000');
  return new URL(path, base);
}

function getAuthHeader(): Record<string, string> {
  const token = localStorage.getItem('superadmin.token') || sessionStorage.getItem('superadmin.token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function getMasterHeaders(): Record<string, string> {
  return {
    'Content-Type': 'application/json',
    ...getAuthHeader()
  };
}

async function handleResponse<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const errorMsg = data?.error?.message || data?.message || `HTTP ${res.status}: ${res.statusText}`;
    throw new Error(errorMsg);
  }
  return data;
}

export interface SuperAdminAccount {
  id: string;
  email: string;
  name: string;
  role: 'SUPER_ADMIN' | 'OPERATOR' | 'AUDITOR';
  isActive: boolean;
  lastLoginAt?: string | null;
  createdAt: string;
  updatedAt: string;
  _count?: { auditLogs: number };
}

export interface CreateAdminPayload {
  name: string;
  email: string;
  password: string;
  role?: 'SUPER_ADMIN' | 'OPERATOR' | 'AUDITOR';
  isActive?: boolean;
}

export interface UpdateAdminPayload {
  name?: string;
  email?: string;
  password?: string;
  role?: 'SUPER_ADMIN' | 'OPERATOR' | 'AUDITOR';
  isActive?: boolean;
}

export interface UpdateCompanyPayload {
  name?: string;
  description?: string;
  adminEmail?: string;
  plan?: 'STARTER' | 'PROFESSIONAL' | 'ENTERPRISE';
  maxUsers?: number;
}

export interface SuperAdminUser {
  id: string;
  email: string;
  name: string;
  role: string;
  createdAt: string;
}

export interface Company {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  status: 'ACTIVE' | 'SUSPENDED' | 'PROVISIONING' | 'FAILED' | 'DEACTIVATED';
  dbHost: string;
  dbPort: number;
  dbName: string;
  dbUser: string;
  dbSsl: boolean;
  adminEmail: string;
  plan: 'STARTER' | 'PROFESSIONAL' | 'ENTERPRISE';
  maxUsers: number;
  suspendedReason?: string | null;
  suspendedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCompanyPayload {
  name: string;
  slug: string;
  description?: string;
  adminEmail: string;
  adminPassword: string;
  adminFirstName?: string;
  adminLastName?: string;
  plan?: 'STARTER' | 'PROFESSIONAL' | 'ENTERPRISE';
  maxUsers?: number;
}

export interface AuditLog {
  id: string;
  action: string;
  details?: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
  createdAt: string;
  admin?: { id: string; name: string; email: string; role: string } | null;
  company?: { id: string; name: string; slug: string; status: string } | null;
}

export interface TenantAdminUser {
  id: string;
  tenantId: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  status: string;
  phoneNumber?: string | null;
  lastLoginAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export const superAdminApi = {
  async login(email: string, password: string) {
    const res = await fetch(`${API_BASE}/api/v1/master/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    return handleResponse<{
      success: boolean;
      data: { token: string; admin: SuperAdminUser };
    }>(res);
  },

  async getProfile() {
    const res = await fetch(`${API_BASE}/api/v1/master/auth/me`, {
      headers: getMasterHeaders()
    });
    return handleResponse<{
      success: boolean;
      data: { admin: SuperAdminUser };
    }>(res);
  },

  async listCompanies(params: { page?: number; limit?: number; search?: string; status?: string } = {}) {
    const url = buildApiUrl('/api/v1/master/companies');
    if (params.page) url.searchParams.set('page', String(params.page));
    if (params.limit) url.searchParams.set('limit', String(params.limit));
    if (params.search) url.searchParams.set('search', params.search);
    if (params.status) url.searchParams.set('status', params.status);

    const res = await fetch(url.toString(), {
      headers: getMasterHeaders()
    });
    return handleResponse<{
      success: boolean;
      data: {
        items: Company[];
        meta: { total: number; page: number; limit: number; totalPages: number };
      };
    }>(res);
  },

  async getCompany(idOrSlug: string) {
    const res = await fetch(`${API_BASE}/api/v1/master/companies/${encodeURIComponent(idOrSlug)}`, {
      headers: getMasterHeaders()
    });
    return handleResponse<{
      success: boolean;
      data: {
        company: Company;
        health: { status: string; latencyMs?: number; error?: string };
        stats?: { userCount: number; projectCount: number; departmentCount: number } | null;
      };
    }>(res);
  },

  async createCompany(payload: CreateCompanyPayload) {
    const res = await fetch(`${API_BASE}/api/v1/master/companies`, {
      method: 'POST',
      headers: getMasterHeaders(),
      body: JSON.stringify(payload)
    });
    return handleResponse<{
      success: boolean;
      message: string;
      data: { company: Company; initialAdmin: any };
    }>(res);
  },

  async updateCompany(idOrSlug: string, payload: UpdateCompanyPayload) {
    const res = await fetch(`${API_BASE}/api/v1/master/companies/${encodeURIComponent(idOrSlug)}`, {
      method: 'PATCH',
      headers: getMasterHeaders(),
      body: JSON.stringify(payload)
    });
    return handleResponse<{
      success: boolean;
      message: string;
      data: { company: Company };
    }>(res);
  },

  // ---------------- Super Admin Users CRUD ----------------
  async listAdmins(params: { page?: number; limit?: number; search?: string; role?: string; isActive?: boolean } = {}) {
    const url = buildApiUrl('/api/v1/master/admins');
    if (params.page) url.searchParams.set('page', String(params.page));
    if (params.limit) url.searchParams.set('limit', String(params.limit));
    if (params.search) url.searchParams.set('search', params.search);
    if (params.role) url.searchParams.set('role', params.role);
    if (params.isActive !== undefined) url.searchParams.set('isActive', String(params.isActive));

    const res = await fetch(url.toString(), {
      headers: getMasterHeaders()
    });
    return handleResponse<{
      success: boolean;
      data: {
        items: SuperAdminAccount[];
        meta: { total: number; page: number; limit: number; totalPages: number };
      };
    }>(res);
  },

  async getAdmin(id: string) {
    const res = await fetch(`${API_BASE}/api/v1/master/admins/${encodeURIComponent(id)}`, {
      headers: getMasterHeaders()
    });
    return handleResponse<{ success: boolean; data: { admin: SuperAdminAccount } }>(res);
  },

  async createAdmin(payload: CreateAdminPayload) {
    const res = await fetch(`${API_BASE}/api/v1/master/admins`, {
      method: 'POST',
      headers: getMasterHeaders(),
      body: JSON.stringify(payload)
    });
    return handleResponse<{ success: boolean; message: string; data: { admin: SuperAdminAccount } }>(res);
  },

  async updateAdmin(id: string, payload: UpdateAdminPayload) {
    const res = await fetch(`${API_BASE}/api/v1/master/admins/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: getMasterHeaders(),
      body: JSON.stringify(payload)
    });
    return handleResponse<{ success: boolean; message: string; data: { admin: SuperAdminAccount } }>(res);
  },

  async deleteAdmin(id: string) {
    const res = await fetch(`${API_BASE}/api/v1/master/admins/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: getMasterHeaders()
    });
    return handleResponse<{ success: boolean; message: string }>(res);
  },

  async suspendCompany(idOrSlug: string, reason: string) {
    const res = await fetch(
      `${API_BASE}/api/v1/master/companies/${encodeURIComponent(idOrSlug)}/suspend`,
      {
        method: 'POST',
        headers: getMasterHeaders(),
        body: JSON.stringify({ reason })
      }
    );
    return handleResponse<{
      success: boolean;
      message: string;
      data: { company: Company };
    }>(res);
  },

  async activateCompany(idOrSlug: string) {
    const res = await fetch(
      `${API_BASE}/api/v1/master/companies/${encodeURIComponent(idOrSlug)}/activate`,
      {
        method: 'POST',
        headers: getMasterHeaders()
      }
    );
    return handleResponse<{
      success: boolean;
      message: string;
      data: { company: Company };
    }>(res);
  },

  async deleteCompany(idOrSlug: string, dropDatabase = false) {
    const res = await fetch(
      `${API_BASE}/api/v1/master/companies/${encodeURIComponent(idOrSlug)}?dropDatabase=${dropDatabase}`,
      {
        method: 'DELETE',
        headers: getMasterHeaders()
      }
    );
    return handleResponse<{ success: boolean; message: string }>(res);
  },

  async listAuditLogs(params: { page?: number; limit?: number; action?: string } = {}) {
    const url = buildApiUrl('/api/v1/master/audit-logs');
    if (params.page) url.searchParams.set('page', String(params.page));
    if (params.limit) url.searchParams.set('limit', String(params.limit));
    if (params.action) url.searchParams.set('action', params.action);

    const res = await fetch(url.toString(), {
      headers: getMasterHeaders()
    });
    return handleResponse<{
      success: boolean;
      data: {
        items: AuditLog[];
        meta: { total: number; page: number; limit: number; totalPages: number };
      };
    }>(res);
  },

  async getMasterHealth() {
    const res = await fetch(`${API_BASE}/health/master`);
    return handleResponse<{
      status: string;
      database: string;
      latencyMs: number;
      activeTenants: number;
    }>(res);
  },

  async checkTenantHealth(slug: string) {
    const res = await fetch(`${API_BASE}/health/tenant/${encodeURIComponent(slug)}`);
    return handleResponse<{
      status: string;
      latencyMs?: number;
      error?: string;
    }>(res);
  },

  async listTenantAdmins(companyIdOrSlug: string) {
    const res = await fetch(
      `${API_BASE}/api/v1/master/companies/${encodeURIComponent(companyIdOrSlug)}/admins`,
      {
        headers: getMasterHeaders()
      }
    );
    return handleResponse<{
      success: boolean;
      data: {
        company: Company;
        admins: TenantAdminUser[];
      };
    }>(res);
  },

  async resetTenantAdminPassword(companyIdOrSlug: string, password: string, userId?: string) {
    const endpoint = userId
      ? `${API_BASE}/api/v1/master/companies/${encodeURIComponent(companyIdOrSlug)}/admins/${encodeURIComponent(userId)}/password`
      : `${API_BASE}/api/v1/master/companies/${encodeURIComponent(companyIdOrSlug)}/admins/password`;

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: getMasterHeaders(),
      body: JSON.stringify({ password, userId })
    });
    return handleResponse<{
      success: boolean;
      message: string;
      data: {
        user: {
          id: string;
          email: string;
          firstName: string;
          lastName: string;
          role: string;
        };
      };
    }>(res);
  }
};
