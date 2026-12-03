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

export interface TenantUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'COMPANY_ADMIN' | 'MANAGER' | 'MEMBER' | 'VIEWER';
  status: 'ACTIVE' | 'INACTIVE' | 'INVITED';
  phoneNumber?: string | null;
  lastLoginAt?: string | null;
  createdAt: string;
  department?: { id: string; name: string; code?: string | null } | null;
}

export interface CreateTenantUserPayload {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: 'COMPANY_ADMIN' | 'MANAGER' | 'MEMBER' | 'VIEWER';
  departmentId?: string | null;
  phoneNumber?: string;
}

export interface EmployeePayload {
  id?: string;
  employeeId?: string;
  name: string;
  email: string;
  password?: string;
  phone: string;
  designation?: string;
  department?: string;
  joiningDate: string;
  experience?: string;
  salary?: string;
  address?: string;
  emergencyContact?: string;
  qualifications?: string;
  bankName?: string;
  accountNumber?: string;
  ifscCode?: string;
  branchName?: string;
  panNumber?: string;
  aadharNumber?: string;
  status: string;
  createdAt?: string;
}

export interface CustomerPayload {
  id?: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  referredBy: string;
  referredPhone: string;
  additionalNotes: string;
  createdAt?: string;
}

export interface ProjectPayload {
  id?: string;
  projectType: 'Internal Project' | 'Client Project';
  name: string;
  about?: string;
  customerId?: string;
  customer?: { id: string; name: string; phone: string; email: string };
  status: string;
  budget?: number | string;
  pricePerSqFt?: number | string;
  startDate?: string;
  endDate?: string;
  address?: string;
  amenities?: string;
  createdAt?: string;
}

export interface AssignmentPayload {
  id?: string;
  employeeId: string;
  employee?: {
    id: string;
    employeeId: string;
    name: string;
    email: string;
    phone: string;
    department?: string;
    designation?: string;
  };
  projectId: string;
  project?: {
    id: string;
    name: string;
    projectType: string;
    status: string;
  };
  effectiveDate?: string;
  status: string;
  createdAt?: string;
}

export interface SupplierPayload {
  id?: string;
  supplierFirmName: string;
  name: string;
  email: string;
  mobileNumber: string;
  address: string;
  city: string;
  gstNumber: string;
  status: string;
  createdAt?: string;
}

export interface ContractorPayload {
  id?: string;
  name: string;
  phone: string;
  email: string;
  panNumber: string;
  address: string;
  description?: string;
  status?: string;
  createdAt?: string;
}

export interface ItemPayload {
  id?: string;
  name: string;
  stockUnit: string;
  reorderLevel: number;
  description?: string;
  createdAt?: string;
}

export interface PublicCompany {
  id: string;
  name: string;
  slug: string;
  status: string;
  plan: string;
}

function getTenantHeaders(slug?: string, token?: string) {
  const s = slug || localStorage.getItem('tenant.slug') || '';
  const t = token || localStorage.getItem('tenant.token') || '';
  return {
    'Content-Type': 'application/json',
    ...(s ? { 'X-Tenant-Slug': s } : {}),
    ...(t ? { Authorization: `Bearer ${t}` } : {})
  };
}

export const tenantApi = {
  /**
   * Fetch active companies for login selector
   */
  async listPublicCompanies() {
    const res = await fetch(`${API_BASE}/api/v1/master/public/companies`);
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(data?.message || 'Failed to fetch companies');
    return (data?.data?.items || []) as PublicCompany[];
  },

  /**
   * Login as a company administrator or user using credentials.
   * Automatically detects and opens the user's corresponding company workspace!
   */
  async login(param1: string, param2: string, param3?: string) {
    let email: string;
    let password: string;
    let slug: string | undefined;

    if (param3 !== undefined) {
      // Legacy signature: login(slug, email, password)
      slug = param1;
      email = param2;
      password = param3;
    } else {
      // New unified signature: login(email, password)
      email = param1;
      password = param2;
      slug = undefined;
    }

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(slug ? { 'X-Tenant-Slug': slug.toLowerCase().trim() } : {})
    };

    const res = await fetch(`${API_BASE}/api/v1/tenant/auth/login`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        email: email.trim().toLowerCase(),
        password,
        companySlug: slug ? slug.toLowerCase().trim() : undefined
      })
    });

    const data = await res.json().catch(() => null);
    if (!res.ok) {
      throw new Error(data?.error?.message || data?.message || 'Login failed. Please check your credentials.');
    }

    return data.data as {
      token: string;
      user: TenantUser;
      company: {
        id: string;
        name: string;
        slug: string;
        plan: string;
        status: string;
      };
    };
  },

  /**
   * Get current company user profile
   */
  async getProfile(slug?: string, token?: string) {
    const res = await fetch(`${API_BASE}/api/v1/tenant/auth/me`, {
      headers: getTenantHeaders(slug, token)
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(data?.error?.message || 'Failed to fetch profile');
    return data.data;
  },

  /**
   * List all admins and users belonging to this company (from isolated database)
   */
  async listUsers(slug?: string, token?: string, params: { search?: string; role?: string } = {}) {
    const url = buildApiUrl('/api/v1/tenant/users');
    if (params.search) url.searchParams.set('search', params.search);
    if (params.role) url.searchParams.set('role', params.role);

    const res = await fetch(url.toString(), {
      headers: getTenantHeaders(slug, token)
    });

    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(data?.error?.message || 'Failed to load company users');
    return data.data as {
      items: TenantUser[];
      meta: { total: number; page: number; limit: number; totalPages: number };
    };
  },

  /**
   * Create a new Company Admin, Manager, or Member in the company's dedicated database
   */
  async createUser(slug: string | undefined, token: string | undefined, payload: CreateTenantUserPayload) {
    const res = await fetch(`${API_BASE}/api/v1/tenant/users`, {
      method: 'POST',
      headers: getTenantHeaders(slug, token),
      body: JSON.stringify(payload)
    });

    const data = await res.json().catch(() => null);
    if (!res.ok) {
      throw new Error(data?.error?.message || data?.message || 'Failed to create user in company database');
    }

    return data.data.user as TenantUser;
  },

  /**
   * Delete a user in this company's database
   */
  async deleteUser(slug: string | undefined, token: string | undefined, id: string) {
    const res = await fetch(`${API_BASE}/api/v1/tenant/users/${id}`, {
      method: 'DELETE',
      headers: getTenantHeaders(slug, token)
    });

    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(data?.error?.message || 'Failed to delete user');
    return data;
  },

  // ==========================================
  // EMPLOYEES (Staff Reg - Exact image inputs)
  // ==========================================
  async listEmployees(slug?: string, token?: string, params: { search?: string } = {}) {
    const url = buildApiUrl('/api/v1/tenant/employees');
    if (params.search) url.searchParams.set('search', params.search);

    const res = await fetch(url.toString(), {
      headers: getTenantHeaders(slug, token)
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(data?.error?.message || 'Failed to load employees');
    return (data.data?.items || []) as EmployeePayload[];
  },

  async getEmployee(slug: string | undefined, token: string | undefined, id: string) {
    const res = await fetch(`${API_BASE}/api/v1/tenant/employees/${id}`, {
      headers: getTenantHeaders(slug, token)
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(data?.error?.message || 'Failed to load employee');
    return data.data.employee as EmployeePayload;
  },

  async createEmployee(slug: string | undefined, token: string | undefined, payload: EmployeePayload) {
    const res = await fetch(`${API_BASE}/api/v1/tenant/employees`, {
      method: 'POST',
      headers: getTenantHeaders(slug, token),
      body: JSON.stringify(payload)
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(data?.error?.message || 'Failed to add employee to company database');
    return data.data.employee as EmployeePayload;
  },

  async deleteEmployee(slug: string | undefined, token: string | undefined, id: string) {
    const res = await fetch(`${API_BASE}/api/v1/tenant/employees/${id}`, {
      method: 'DELETE',
      headers: getTenantHeaders(slug, token)
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(data?.error?.message || 'Failed to delete employee');
    return data;
  },

  // ==========================================
  // CUSTOMERS (Exact image inputs)
  // ==========================================
  async listCustomers(slug?: string, token?: string, params: { search?: string } = {}) {
    const url = buildApiUrl('/api/v1/tenant/customers');
    if (params.search) url.searchParams.set('search', params.search);

    const res = await fetch(url.toString(), {
      headers: getTenantHeaders(slug, token)
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(data?.error?.message || 'Failed to load customers');
    return (data.data?.items || []) as CustomerPayload[];
  },

  async getCustomer(slug: string | undefined, token: string | undefined, id: string) {
    const res = await fetch(`${API_BASE}/api/v1/tenant/customers/${id}`, {
      headers: getTenantHeaders(slug, token)
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(data?.error?.message || 'Failed to load customer');
    return data.data.customer as CustomerPayload;
  },

  async createCustomer(slug: string | undefined, token: string | undefined, payload: CustomerPayload) {
    const res = await fetch(`${API_BASE}/api/v1/tenant/customers`, {
      method: 'POST',
      headers: getTenantHeaders(slug, token),
      body: JSON.stringify(payload)
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(data?.error?.message || 'Failed to add customer to company database');
    return data.data.customer as CustomerPayload;
  },

  async deleteCustomer(slug: string | undefined, token: string | undefined, id: string) {
    const res = await fetch(`${API_BASE}/api/v1/tenant/customers/${id}`, {
      method: 'DELETE',
      headers: getTenantHeaders(slug, token)
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(data?.error?.message || 'Failed to delete customer');
    return data;
  },

  // ==========================================
  // PROJECTS (Exact image inputs)
  // ==========================================
  async listProjects(slug?: string, token?: string, params: { status?: string } = {}) {
    const url = buildApiUrl('/api/v1/tenant/projects');
    if (params.status) url.searchParams.set('status', params.status);

    const res = await fetch(url.toString(), {
      headers: getTenantHeaders(slug, token)
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(data?.error?.message || 'Failed to load projects');
    return (data.data?.projects || []) as ProjectPayload[];
  },

  async getProject(slug: string | undefined, token: string | undefined, id: string) {
    const res = await fetch(`${API_BASE}/api/v1/tenant/projects/${id}`, {
      headers: getTenantHeaders(slug, token)
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(data?.error?.message || 'Failed to load project');
    return data.data.project as ProjectPayload;
  },

  async createProject(slug: string | undefined, token: string | undefined, payload: ProjectPayload) {
    const res = await fetch(`${API_BASE}/api/v1/tenant/projects`, {
      method: 'POST',
      headers: getTenantHeaders(slug, token),
      body: JSON.stringify(payload)
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(data?.error?.message || 'Failed to create project in company database');
    return data.data.project as ProjectPayload;
  },

  async updateProject(slug: string | undefined, token: string | undefined, id: string, payload: Partial<ProjectPayload>) {
    const res = await fetch(`${API_BASE}/api/v1/tenant/projects/${id}`, {
      method: 'PATCH',
      headers: getTenantHeaders(slug, token),
      body: JSON.stringify(payload)
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(data?.error?.message || 'Failed to update project in company database');
    return data.data.project as ProjectPayload;
  },

  async deleteProject(slug: string | undefined, token: string | undefined, id: string) {
    const res = await fetch(`${API_BASE}/api/v1/tenant/projects/${id}`, {
      method: 'DELETE',
      headers: getTenantHeaders(slug, token)
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(data?.error?.message || 'Failed to delete project');
    return data;
  },

  // ==========================================
  // PROJECT ASSIGNMENTS (Exact Image 1 Inputs)
  // ==========================================
  async listAssignments(slug?: string, token?: string, params: { projectId?: string; employeeId?: string; status?: string } = {}) {
    const url = buildApiUrl('/api/v1/tenant/assignments');
    if (params.projectId) url.searchParams.set('projectId', params.projectId);
    if (params.employeeId) url.searchParams.set('employeeId', params.employeeId);
    if (params.status) url.searchParams.set('status', params.status);

    const res = await fetch(url.toString(), {
      headers: getTenantHeaders(slug, token)
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(data?.error?.message || 'Failed to load assignments');
    return (data.data?.items || []) as AssignmentPayload[];
  },

  async createAssignment(slug: string | undefined, token: string | undefined, payload: AssignmentPayload) {
    const res = await fetch(`${API_BASE}/api/v1/tenant/assignments`, {
      method: 'POST',
      headers: getTenantHeaders(slug, token),
      body: JSON.stringify(payload)
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(data?.error?.message || 'Failed to create assignment in company database');
    return data.data.assignment as AssignmentPayload;
  },

  async updateAssignment(slug: string | undefined, token: string | undefined, id: string, payload: Partial<AssignmentPayload>) {
    const res = await fetch(`${API_BASE}/api/v1/tenant/assignments/${id}`, {
      method: 'PATCH',
      headers: getTenantHeaders(slug, token),
      body: JSON.stringify(payload)
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(data?.error?.message || 'Failed to update assignment');
    return data.data.assignment as AssignmentPayload;
  },

  async deleteAssignment(slug: string | undefined, token: string | undefined, id: string) {
    const res = await fetch(`${API_BASE}/api/v1/tenant/assignments/${id}`, {
      method: 'DELETE',
      headers: getTenantHeaders(slug, token)
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(data?.error?.message || 'Failed to delete assignment');
    return data;
  },

  // ==========================================
  // SUPPLIERS (Exact Image 2 Inputs)
  // ==========================================
  async listSuppliers(slug?: string, token?: string, params: { search?: string; status?: string } = {}) {
    const url = buildApiUrl('/api/v1/tenant/suppliers');
    if (params.search) url.searchParams.set('search', params.search);
    if (params.status) url.searchParams.set('status', params.status);

    const res = await fetch(url.toString(), {
      headers: getTenantHeaders(slug, token)
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(data?.error?.message || 'Failed to load suppliers');
    return (data.data?.items || []) as SupplierPayload[];
  },

  async getSupplier(slug: string | undefined, token: string | undefined, id: string) {
    const res = await fetch(`${API_BASE}/api/v1/tenant/suppliers/${id}`, {
      headers: getTenantHeaders(slug, token)
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(data?.error?.message || 'Failed to load supplier');
    return data.data.supplier as SupplierPayload;
  },

  async createSupplier(slug: string | undefined, token: string | undefined, payload: SupplierPayload) {
    const res = await fetch(`${API_BASE}/api/v1/tenant/suppliers`, {
      method: 'POST',
      headers: getTenantHeaders(slug, token),
      body: JSON.stringify(payload)
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(data?.error?.message || 'Failed to add supplier to company database');
    return data.data.supplier as SupplierPayload;
  },

  async updateSupplier(slug: string | undefined, token: string | undefined, id: string, payload: Partial<SupplierPayload>) {
    const res = await fetch(`${API_BASE}/api/v1/tenant/suppliers/${id}`, {
      method: 'PATCH',
      headers: getTenantHeaders(slug, token),
      body: JSON.stringify(payload)
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(data?.error?.message || 'Failed to update supplier');
    return data.data.supplier as SupplierPayload;
  },

  async deleteSupplier(slug: string | undefined, token: string | undefined, id: string) {
    const res = await fetch(`${API_BASE}/api/v1/tenant/suppliers/${id}`, {
      method: 'DELETE',
      headers: getTenantHeaders(slug, token)
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(data?.error?.message || 'Failed to delete supplier');
    return data;
  },

  // ==========================================
  // CONTRACTORS (Exact Image 3 Inputs)
  // ==========================================
  async listContractors(slug?: string, token?: string, params: { search?: string; status?: string } = {}) {
    const url = buildApiUrl('/api/v1/tenant/contractors');
    if (params.search) url.searchParams.set('search', params.search);
    if (params.status) url.searchParams.set('status', params.status);

    const res = await fetch(url.toString(), {
      headers: getTenantHeaders(slug, token)
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(data?.error?.message || 'Failed to load contractors');
    return (data.data?.items || []) as ContractorPayload[];
  },

  async getContractor(slug: string | undefined, token: string | undefined, id: string) {
    const res = await fetch(`${API_BASE}/api/v1/tenant/contractors/${id}`, {
      headers: getTenantHeaders(slug, token)
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(data?.error?.message || 'Failed to load contractor');
    return data.data.contractor as ContractorPayload;
  },

  async createContractor(slug: string | undefined, token: string | undefined, payload: ContractorPayload) {
    const res = await fetch(`${API_BASE}/api/v1/tenant/contractors`, {
      method: 'POST',
      headers: getTenantHeaders(slug, token),
      body: JSON.stringify(payload)
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(data?.error?.message || 'Failed to add contractor to company database');
    return data.data.contractor as ContractorPayload;
  },

  async updateContractor(slug: string | undefined, token: string | undefined, id: string, payload: Partial<ContractorPayload>) {
    const res = await fetch(`${API_BASE}/api/v1/tenant/contractors/${id}`, {
      method: 'PATCH',
      headers: getTenantHeaders(slug, token),
      body: JSON.stringify(payload)
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(data?.error?.message || 'Failed to update contractor');
    return data.data.contractor as ContractorPayload;
  },

  async deleteContractor(slug: string | undefined, token: string | undefined, id: string) {
    const res = await fetch(`${API_BASE}/api/v1/tenant/contractors/${id}`, {
      method: 'DELETE',
      headers: getTenantHeaders(slug, token)
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(data?.error?.message || 'Failed to delete contractor');
    return data;
  },

  // ==========================================
  // ITEMS (Exact Image 4 Inputs)
  // ==========================================
  async listItems(slug?: string, token?: string, params: { search?: string; stockUnit?: string } = {}) {
    const url = buildApiUrl('/api/v1/tenant/items');
    if (params.search) url.searchParams.set('search', params.search);
    if (params.stockUnit) url.searchParams.set('stockUnit', params.stockUnit);

    const res = await fetch(url.toString(), {
      headers: getTenantHeaders(slug, token)
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(data?.error?.message || 'Failed to load items');
    return (data.data?.items || []) as ItemPayload[];
  },

  async getItem(slug: string | undefined, token: string | undefined, id: string) {
    const res = await fetch(`${API_BASE}/api/v1/tenant/items/${id}`, {
      headers: getTenantHeaders(slug, token)
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(data?.error?.message || 'Failed to load item');
    return data.data.item as ItemPayload;
  },

  async createItem(slug: string | undefined, token: string | undefined, payload: ItemPayload) {
    const res = await fetch(`${API_BASE}/api/v1/tenant/items`, {
      method: 'POST',
      headers: getTenantHeaders(slug, token),
      body: JSON.stringify(payload)
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(data?.error?.message || 'Failed to add item to company database');
    return data.data.item as ItemPayload;
  },

  async updateItem(slug: string | undefined, token: string | undefined, id: string, payload: Partial<ItemPayload>) {
    const res = await fetch(`${API_BASE}/api/v1/tenant/items/${id}`, {
      method: 'PATCH',
      headers: getTenantHeaders(slug, token),
      body: JSON.stringify(payload)
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(data?.error?.message || 'Failed to update item');
    return data.data.item as ItemPayload;
  },

  async deleteItem(slug: string | undefined, token: string | undefined, id: string) {
    const res = await fetch(`${API_BASE}/api/v1/tenant/items/${id}`, {
      method: 'DELETE',
      headers: getTenantHeaders(slug, token)
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(data?.error?.message || 'Failed to delete item');
    return data;
  },

  /**
   * Get company profile & resource usage
   */
  async getCompanyProfile(slug?: string, token?: string) {
    const res = await fetch(`${API_BASE}/api/v1/tenant/company/profile`, {
      headers: getTenantHeaders(slug, token)
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(data?.error?.message || 'Failed to fetch company profile');
    return data.data;
  }
};
