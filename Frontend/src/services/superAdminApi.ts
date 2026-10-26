const API_BASE = 'http://localhost:5000';

function getAuthHeader() {
  const token = localStorage.getItem('superadmin.token') || sessionStorage.getItem('superadmin.token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function handleResponse<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const errorMsg = data?.error?.message || data?.message || `HTTP ${res.status}: ${res.statusText}`;
    throw new Error(errorMsg);
  }
  return data;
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
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader()
      }
    });
    return handleResponse<{
      success: boolean;
      data: { admin: SuperAdminUser };
    }>(res);
  },

  async listCompanies(params: { page?: number; limit?: number; search?: string; status?: string } = {}) {
    const url = new URL(`${API_BASE}/api/v1/master/companies`);
    if (params.page) url.searchParams.set('page', String(params.page));
    if (params.limit) url.searchParams.set('limit', String(params.limit));
    if (params.search) url.searchParams.set('search', params.search);
    if (params.status) url.searchParams.set('status', params.status);

    const res = await fetch(url.toString(), {
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader()
      }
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
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader()
      }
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
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader()
      },
      body: JSON.stringify(payload)
    });
    return handleResponse<{
      success: boolean;
      message: string;
      data: { company: Company; initialAdmin: any };
    }>(res);
  },

  async suspendCompany(idOrSlug: string, reason: string) {
    const res = await fetch(
      `${API_BASE}/api/v1/master/companies/${encodeURIComponent(idOrSlug)}/suspend`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader()
        },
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
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader()
        }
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
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader()
        }
      }
    );
    return handleResponse<{ success: boolean; message: string }>(res);
  },

  async listAuditLogs(params: { page?: number; limit?: number; action?: string } = {}) {
    const url = new URL(`${API_BASE}/api/v1/master/audit-logs`);
    if (params.page) url.searchParams.set('page', String(params.page));
    if (params.limit) url.searchParams.set('limit', String(params.limit));
    if (params.action) url.searchParams.set('action', params.action);

    const res = await fetch(url.toString(), {
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader()
      }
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
  }
};
