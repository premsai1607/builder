import { useState, useEffect } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  Building2,
  Server,
  Plus,
  RefreshCw,
  Search,
  CheckCircle2,
  AlertTriangle,
  Trash2,
  Eye,
  Shield,
  ChevronLeft,
  ChevronRight,
  Database,
  Clock,
  Menu,
  X,
  Edit,
  UserPlus,
  User,
  UserCheck,
  UserX,
  KeyRound
} from 'lucide-react';
import { useSuperAdmin } from '@/context/SuperAdminContext';
import {
  superAdminApi,
  type Company,
  type AuditLog,
  type SuperAdminAccount
} from '@/services/superAdminApi';
import { ProvisionCompanyModal } from './ProvisionCompanyModal';
import { CompanyDetailsModal } from './CompanyDetailsModal';
import {
  SuspendCompanyModal,
  DeleteCompanyModal,
  EditCompanyModal,
  CreateAdminModal,
  EditAdminModal,
  DeleteAdminModal,
  ManageTenantAdminsModal
} from './ActionModals';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

type ActiveTab = 'companies' | 'admins' | 'health' | 'audit';

export function SuperAdminDashboard() {
  const { admin, logout } = useSuperAdmin();

  const [tab, setTab] = useState<ActiveTab>('companies');
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Super Admins state
  const [admins, setAdmins] = useState<SuperAdminAccount[]>([]);
  const [adminsLoading, setAdminsLoading] = useState(false);
  const [adminSearch, setAdminSearch] = useState('');
  const [adminRoleFilter, setAdminRoleFilter] = useState('');
  const [adminStatusFilter, setAdminStatusFilter] = useState('');

  // Health state
  const [masterHealth, setMasterHealth] = useState<{
    status: string;
    latencyMs: number;
    activeTenants: number;
  } | null>(null);

  // Audit logs state
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [auditLoading, setAuditLoading] = useState(false);

  // Modals for Companies
  const [isProvisionOpen, setIsProvisionOpen] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isEditCompanyOpen, setIsEditCompanyOpen] = useState(false);
  const [isSuspendOpen, setIsSuspendOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isTenantAdminsOpen, setIsTenantAdminsOpen] = useState(false);

  // Modals for Admins
  const [isCreateAdminOpen, setIsCreateAdminOpen] = useState(false);
  const [selectedAdmin, setSelectedAdmin] = useState<SuperAdminAccount | null>(null);
  const [isEditAdminOpen, setIsEditAdminOpen] = useState(false);
  const [isDeleteAdminOpen, setIsDeleteAdminOpen] = useState(false);

  if (!admin) {
    return <Navigate to="/superadmin/login" replace />;
  }

  // Load companies & master health on mount
  useEffect(() => {
    fetchCompanies();
    fetchMasterHealth();
  }, [statusFilter]);

  // Load data when tab changes
  useEffect(() => {
    if (tab === 'admins') {
      fetchAdmins();
    } else if (tab === 'audit') {
      fetchAuditLogs();
    }
  }, [tab, adminRoleFilter, adminStatusFilter]);

  async function fetchCompanies() {
    setLoading(true);
    try {
      const res = await superAdminApi.listCompanies({
        search: search || undefined,
        status: statusFilter || undefined,
        limit: 100
      });
      setCompanies(res.data.items);
    } catch (err: any) {
      toast.error(err.message || 'Failed to load companies');
    } finally {
      setLoading(false);
    }
  }

  async function fetchAdmins() {
    setAdminsLoading(true);
    try {
      const res = await superAdminApi.listAdmins({
        search: adminSearch || undefined,
        role: adminRoleFilter || undefined,
        isActive:
          adminStatusFilter === 'active'
            ? true
            : adminStatusFilter === 'inactive'
            ? false
            : undefined,
        limit: 100
      });
      setAdmins(res.data.items);
    } catch (err: any) {
      toast.error(err.message || 'Failed to load super admins');
    } finally {
      setAdminsLoading(false);
    }
  }

  async function fetchMasterHealth() {
    try {
      const res = await superAdminApi.getMasterHealth();
      setMasterHealth({
        status: res.status,
        latencyMs: res.latencyMs,
        activeTenants: res.activeTenants
      });
    } catch {
      setMasterHealth({
        status: 'DOWN',
        latencyMs: -1,
        activeTenants: 0
      });
    }
  }

  async function fetchAuditLogs() {
    setAuditLoading(true);
    try {
      const res = await superAdminApi.listAuditLogs({ limit: 50 });
      setAuditLogs(res.data.items);
    } catch (err: any) {
      toast.error(err.message || 'Failed to load audit logs');
    } finally {
      setAuditLoading(false);
    }
  }

  const handleActivate = async (company: Company) => {
    try {
      await superAdminApi.activateCompany(company.slug);
      toast.success(`Company "${company.name}" activated`);
      fetchCompanies();
    } catch (err: any) {
      toast.error(err.message || 'Failed to activate company');
    }
  };

  const activeCount = companies.filter((c) => c.status === 'ACTIVE').length;
  const suspendedCount = companies.filter((c) => c.status === 'SUSPENDED').length;
  const activeAdminsCount = admins.filter((a) => a.isActive).length;

  return (
    <div className="min-h-screen bg-background text-foreground flex">
      {/* ============================================================== */}
      {/* SIDEBAR                                                        */}
      {/* ============================================================== */}
      <aside
        className={cn(
          'hidden lg:flex flex-col border-r border-border bg-card transition-all duration-300 relative shrink-0',
          sidebarCollapsed ? 'w-20' : 'w-64'
        )}
      >
        {/* Brand / Logo */}
        <div className="h-16 border-b border-border flex items-center px-4 justify-between">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-10 h-10 rounded-2xl bg-primary flex items-center justify-center text-primary-foreground font-black text-sm tracking-widest shadow-sm shrink-0">
              BA
            </div>
            {!sidebarCollapsed && (
              <div className="leading-tight truncate">
                <span className="font-bold text-sm tracking-tight text-foreground block">
                  BuildPro
                </span>
                <span className="text-[10px] font-semibold text-primary block uppercase tracking-wider">
                  Super Admin
                </span>
              </div>
            )}
          </div>
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition cursor-pointer"
            title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {sidebarCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        </div>

        {/* Navigation Links */}
        <div className="flex-1 px-3 py-4 space-y-6 overflow-y-auto">
          <div>
            {!sidebarCollapsed && (
              <p className="px-3 pb-1.5 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                Platform Control
              </p>
            )}
            <ul className="space-y-1">
              {/* Companies Tab */}
              <li>
                <button
                  type="button"
                  onClick={() => setTab('companies')}
                  className={cn(
                    'flex min-h-10 w-full items-center gap-3 rounded-xl px-3 text-xs font-medium transition-colors cursor-pointer',
                    tab === 'companies'
                      ? 'bg-primary text-primary-foreground font-semibold shadow-xs'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                    sidebarCollapsed && 'justify-center px-0'
                  )}
                  title="Companies & Databases"
                >
                  <Building2 size={18} />
                  {!sidebarCollapsed && (
                    <div className="flex items-center justify-between flex-1">
                      <span>Companies</span>
                      <span
                        className={cn(
                          'text-[10px] px-1.5 py-0.5 rounded-full font-mono',
                          tab === 'companies'
                            ? 'bg-primary-foreground/20 text-primary-foreground'
                            : 'bg-muted text-muted-foreground'
                        )}
                      >
                        {companies.length}
                      </span>
                    </div>
                  )}
                </button>
              </li>

              {/* Super Admins Tab */}
              <li>
                <button
                  type="button"
                  onClick={() => setTab('admins')}
                  className={cn(
                    'flex min-h-10 w-full items-center gap-3 rounded-xl px-3 text-xs font-medium transition-colors cursor-pointer',
                    tab === 'admins'
                      ? 'bg-primary text-primary-foreground font-semibold shadow-xs'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                    sidebarCollapsed && 'justify-center px-0'
                  )}
                  title="Super Admins Management"
                >
                  <Shield size={18} />
                  {!sidebarCollapsed && (
                    <div className="flex items-center justify-between flex-1">
                      <span>Super Admins</span>
                      <span
                        className={cn(
                          'text-[10px] px-1.5 py-0.5 rounded-full font-mono',
                          tab === 'admins'
                            ? 'bg-primary-foreground/20 text-primary-foreground'
                            : 'bg-muted text-muted-foreground'
                        )}
                      >
                        {admins.length}
                      </span>
                    </div>
                  )}
                </button>
              </li>

              {/* Fleet Health Tab */}
              <li>
                <button
                  type="button"
                  onClick={() => setTab('health')}
                  className={cn(
                    'flex min-h-10 w-full items-center gap-3 rounded-xl px-3 text-xs font-medium transition-colors cursor-pointer',
                    tab === 'health'
                      ? 'bg-primary text-primary-foreground font-semibold shadow-xs'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                    sidebarCollapsed && 'justify-center px-0'
                  )}
                  title="Master DB & Fleet Health"
                >
                  <Server size={18} />
                  {!sidebarCollapsed && <span>Fleet Health</span>}
                </button>
              </li>

              {/* Audit Trail Tab */}
              <li>
                <button
                  type="button"
                  onClick={() => setTab('audit')}
                  className={cn(
                    'flex min-h-10 w-full items-center gap-3 rounded-xl px-3 text-xs font-medium transition-colors cursor-pointer',
                    tab === 'audit'
                      ? 'bg-primary text-primary-foreground font-semibold shadow-xs'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                    sidebarCollapsed && 'justify-center px-0'
                  )}
                  title="System Audit Trail"
                >
                  <Clock size={18} />
                  {!sidebarCollapsed && <span>Audit Trail</span>}
                </button>
              </li>
            </ul>
          </div>

          <div>
            {!sidebarCollapsed && (
              <p className="px-3 pb-1.5 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                Workspaces & Users
              </p>
            )}
            <ul className="space-y-1">
              <li>
                <Link
                  to="/company-admins"
                  className={cn(
                    'flex min-h-10 w-full items-center gap-3 rounded-xl px-3 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors',
                    sidebarCollapsed && 'justify-center px-0'
                  )}
                  title="Company Admins"
                >
                  <User size={18} />
                  {!sidebarCollapsed && <span>Tenant Admins</span>}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* User Card & Sign Out */}
        <div className="p-3 border-t border-border">
          <div
            className={cn(
              'flex items-center gap-3 p-2 rounded-xl bg-muted/50 border border-border/60',
              sidebarCollapsed ? 'justify-center p-2' : ''
            )}
          >
            <div className="w-8 h-8 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold text-xs shrink-0">
              {admin.name.charAt(0).toUpperCase()}
            </div>
            {!sidebarCollapsed && (
              <div className="flex-1 min-w-0">
                <div className="text-xs font-semibold text-foreground truncate">{admin.name}</div>
                <div className="text-[10px] text-muted-foreground truncate">{admin.email}</div>
              </div>
            )}
            {!sidebarCollapsed && (
              <button
                onClick={logout}
                className="text-[11px] text-destructive hover:underline font-semibold cursor-pointer"
              >
                Exit
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* ============================================================== */}
      {/* MAIN CONTENT AREA                                              */}
      {/* ============================================================== */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Top Navbar */}
        <header className="h-16 border-b border-border bg-card/80 backdrop-blur-md sticky top-0 z-20 flex items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg text-muted-foreground hover:bg-muted"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-semibold tracking-tight text-foreground">
                  {tab === 'companies' && 'Companies & Tenant Workspaces'}
                  {tab === 'admins' && 'Super Admins & Roles Management'}
                  {tab === 'health' && 'Master Database & Fleet Health'}
                  {tab === 'audit' && 'Central Administrative Audit Trail'}
                </h1>
                <span className="text-[10px] bg-primary/10 border border-primary/20 text-primary font-mono px-2 py-0.5 rounded-full font-semibold">
                  SUPER ADMIN
                </span>
              </div>
            </div>
          </div>

          {/* Right Header Status Badges & Quick Action */}
          <div className="flex items-center gap-2.5">
            {masterHealth && (
              <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-muted/60 border border-border rounded-full text-xs">
                <span
                  className={cn(
                    'w-2 h-2 rounded-full',
                    masterHealth.status === 'UP' ? 'bg-emerald-500 animate-pulse' : 'bg-destructive'
                  )}
                />
                <span className="font-semibold text-foreground">DB: {masterHealth.status}</span>
                {masterHealth.latencyMs >= 0 && (
                  <span className="text-muted-foreground text-[10px]">
                    ({masterHealth.latencyMs}ms)
                  </span>
                )}
              </div>
            )}

            {tab === 'companies' && (
              <button
                onClick={() => setIsProvisionOpen(true)}
                className="px-3.5 py-1.5 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold rounded-xl text-xs flex items-center gap-1.5 shadow-sm transition cursor-pointer"
              >
                <Plus size={14} />
                <span>Register Company</span>
              </button>
            )}

            {tab === 'admins' && (
              <button
                onClick={() => setIsCreateAdminOpen(true)}
                className="px-3.5 py-1.5 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold rounded-xl text-xs flex items-center gap-1.5 shadow-sm transition cursor-pointer"
              >
                <UserPlus size={14} />
                <span>Add Super Admin</span>
              </button>
            )}
          </div>
        </header>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-card border-b border-border p-4 space-y-2">
            <button
              onClick={() => {
                setTab('companies');
                setMobileMenuOpen(false);
              }}
              className={cn(
                'w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium',
                tab === 'companies'
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-muted'
              )}
            >
              <Building2 size={16} />
              <span>Companies & Workspaces</span>
            </button>

            <button
              onClick={() => {
                setTab('admins');
                setMobileMenuOpen(false);
              }}
              className={cn(
                'w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium',
                tab === 'admins'
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-muted'
              )}
            >
              <Shield size={16} />
              <span>Super Admins</span>
            </button>

            <button
              onClick={() => {
                setTab('health');
                setMobileMenuOpen(false);
              }}
              className={cn(
                'w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium',
                tab === 'health'
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-muted'
              )}
            >
              <Server size={16} />
              <span>Fleet Health</span>
            </button>

            <button
              onClick={() => {
                setTab('audit');
                setMobileMenuOpen(false);
              }}
              className={cn(
                'w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium',
                tab === 'audit'
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-muted'
              )}
            >
              <Clock size={16} />
              <span>Central Audit Trail</span>
            </button>

            <div className="pt-2 border-t border-border flex justify-between items-center text-xs">
              <span className="text-muted-foreground">{admin.email}</span>
              <button onClick={logout} className="text-destructive font-semibold">
                Sign Out
              </button>
            </div>
          </div>
        )}

        {/* Content Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          {/* ============================================================== */}
          {/* TAB 1: COMPANIES                                               */}
          {/* ============================================================== */}
          {tab === 'companies' && (
            <div className="space-y-6">
              {/* Stat Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="rounded-2xl border border-border bg-card p-4 shadow-xs">
                  <div className="text-xs font-medium text-muted-foreground">Total Companies</div>
                  <div className="text-2xl font-bold tracking-tight text-foreground mt-1">
                    {companies.length}
                  </div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">
                    Single Shared PostgreSQL DB
                  </div>
                </div>

                <div className="rounded-2xl border border-border bg-card p-4 shadow-xs">
                  <div className="text-xs font-medium text-muted-foreground">Active Tenants</div>
                  <div className="text-2xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400 mt-1">
                    {activeCount}
                  </div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">Online & isolated</div>
                </div>

                <div className="rounded-2xl border border-border bg-card p-4 shadow-xs">
                  <div className="text-xs font-medium text-muted-foreground">Suspended</div>
                  <div className="text-2xl font-bold tracking-tight text-amber-600 dark:text-amber-400 mt-1">
                    {suspendedCount}
                  </div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">Access blocked</div>
                </div>

                <div className="rounded-2xl border border-border bg-card p-4 shadow-xs">
                  <div className="text-xs font-medium text-muted-foreground">Data Isolation</div>
                  <div className="text-2xl font-bold tracking-tight text-primary mt-1">100%</div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">
                    Tenant ID Partitioned
                  </div>
                </div>
              </div>

              {/* Filters & Actions Bar */}
              <div className="rounded-2xl border border-border bg-card p-4 shadow-xs flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search by company name, slug, or admin email..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && fetchCompanies()}
                    className="w-full pl-9 pr-4 py-2 bg-background border border-input rounded-xl text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary transition"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="bg-background border border-input rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary transition"
                  >
                    <option value="">All Statuses</option>
                    <option value="ACTIVE">Active</option>
                    <option value="SUSPENDED">Suspended</option>
                    <option value="PROVISIONING">Provisioning</option>
                  </select>

                  <button
                    onClick={fetchCompanies}
                    disabled={loading}
                    className="p-2 border border-input bg-background hover:bg-muted text-muted-foreground hover:text-foreground rounded-xl transition cursor-pointer"
                    title="Refresh List"
                  >
                    <RefreshCw className={cn('w-4 h-4', loading && 'animate-spin')} />
                  </button>
                </div>
              </div>

              {/* Companies Data Table */}
              <div className="rounded-2xl border border-border bg-card shadow-xs overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-muted/50 text-muted-foreground border-b border-border">
                      <tr>
                        <th className="py-3 px-4 font-semibold">Company & Slug</th>
                        <th className="py-3 px-4 font-semibold">Tenant ID & DB</th>
                        <th className="py-3 px-4 font-semibold">Plan</th>
                        <th className="py-3 px-4 font-semibold">Primary Admin</th>
                        <th className="py-3 px-4 font-semibold">Status</th>
                        <th className="py-3 px-4 font-semibold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {loading ? (
                        <tr>
                          <td colSpan={6} className="py-12 text-center text-muted-foreground">
                            <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-primary" />
                            Loading companies...
                          </td>
                        </tr>
                      ) : companies.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-12 text-center text-muted-foreground">
                            <Building2 className="w-8 h-8 mx-auto mb-2 text-muted-foreground/60" />
                            No companies found. Click "Register Company" to get started.
                          </td>
                        </tr>
                      ) : (
                        companies.map((company) => (
                          <tr key={company.id} className="hover:bg-muted/40 transition">
                            <td className="py-3.5 px-4">
                              <div className="font-semibold text-foreground">{company.name}</div>
                              <div className="text-[11px] font-mono text-primary mt-0.5">
                                {company.slug}
                              </div>
                            </td>

                            <td className="py-3.5 px-4 font-mono text-muted-foreground">
                              <div className="flex items-center gap-1.5" title={company.id}>
                                <Database className="w-3.5 h-3.5 text-primary" />
                                <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                                  {company.id.slice(0, 13)}...
                                </span>
                              </div>
                              <div className="text-[10px] text-muted-foreground mt-0.5">
                                Shared Database
                              </div>
                            </td>

                            <td className="py-3.5 px-4">
                              <span className="px-2 py-0.5 rounded-full bg-muted border border-border text-[10px] font-semibold text-foreground">
                                {company.plan}
                              </span>
                            </td>

                            <td className="py-3.5 px-4 text-foreground">
                              <div>{company.adminEmail}</div>
                              <div className="text-[10px] text-muted-foreground">
                                Max capacity: {company.maxUsers} users
                              </div>
                            </td>

                            <td className="py-3.5 px-4">
                              <span
                                className={cn(
                                  'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold tracking-wide',
                                  company.status === 'ACTIVE'
                                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                                    : company.status === 'SUSPENDED'
                                    ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
                                    : 'bg-muted text-muted-foreground border border-border'
                                )}
                              >
                                {company.status}
                              </span>
                            </td>

                            <td className="py-3.5 px-4 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                {/* Inspect / View */}
                                <button
                                  onClick={() => {
                                    setSelectedCompany(company);
                                    setIsDetailsOpen(true);
                                  }}
                                  className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition cursor-pointer"
                                  title="Inspect Tenant Details"
                                >
                                  <Eye className="w-4 h-4" />
                                </button>

                                {/* Change Tenant Admin Password */}
                                <button
                                  onClick={() => {
                                    setSelectedCompany(company);
                                    setIsTenantAdminsOpen(true);
                                  }}
                                  className="p-1.5 text-primary hover:text-primary/90 hover:bg-primary/10 rounded-lg transition cursor-pointer"
                                  title="Change Tenant Admin Password"
                                >
                                  <KeyRound className="w-4 h-4" />
                                </button>

                                {/* Edit Company */}
                                <button
                                  onClick={() => {
                                    setSelectedCompany(company);
                                    setIsEditCompanyOpen(true);
                                  }}
                                  className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition cursor-pointer"
                                  title="Edit Company"
                                >
                                  <Edit className="w-4 h-4" />
                                </button>

                                {/* Suspend or Activate */}
                                {company.status === 'ACTIVE' ? (
                                  <button
                                    onClick={() => {
                                      setSelectedCompany(company);
                                      setIsSuspendOpen(true);
                                    }}
                                    className="p-1.5 text-amber-600 hover:text-amber-700 dark:text-amber-400 hover:bg-amber-500/10 rounded-lg transition cursor-pointer"
                                    title="Suspend Company"
                                  >
                                    <AlertTriangle className="w-4 h-4" />
                                  </button>
                                ) : (
                                  <button
                                    onClick={() => handleActivate(company)}
                                    className="p-1.5 text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/10 rounded-lg transition cursor-pointer"
                                    title="Activate Company"
                                  >
                                    <CheckCircle2 className="w-4 h-4" />
                                  </button>
                                )}

                                {/* Delete */}
                                <button
                                  onClick={() => {
                                    setSelectedCompany(company);
                                    setIsDeleteOpen(true);
                                  }}
                                  className="p-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg transition cursor-pointer"
                                  title="Delete Company"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* TAB 2: SUPER ADMIN USERS CRUD                                  */}
          {/* ============================================================== */}
          {tab === 'admins' && (
            <div className="space-y-6">
              {/* Stat Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="rounded-2xl border border-border bg-card p-4 shadow-xs">
                  <div className="text-xs font-medium text-muted-foreground">Total Admins</div>
                  <div className="text-2xl font-bold tracking-tight text-foreground mt-1">
                    {admins.length}
                  </div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">
                    Platform Super Admins
                  </div>
                </div>

                <div className="rounded-2xl border border-border bg-card p-4 shadow-xs">
                  <div className="text-xs font-medium text-muted-foreground">Active Accounts</div>
                  <div className="text-2xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400 mt-1">
                    {activeAdminsCount}
                  </div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">Can sign in</div>
                </div>

                <div className="rounded-2xl border border-border bg-card p-4 shadow-xs">
                  <div className="text-xs font-medium text-muted-foreground">Operators</div>
                  <div className="text-2xl font-bold tracking-tight text-sky-600 dark:text-sky-400 mt-1">
                    {admins.filter((a) => a.role === 'OPERATOR').length}
                  </div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">
                    Tenant ops privileges
                  </div>
                </div>

                <div className="rounded-2xl border border-border bg-card p-4 shadow-xs">
                  <div className="text-xs font-medium text-muted-foreground">Auditors</div>
                  <div className="text-2xl font-bold tracking-tight text-purple-600 dark:text-purple-400 mt-1">
                    {admins.filter((a) => a.role === 'AUDITOR').length}
                  </div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">
                    Read-only log observers
                  </div>
                </div>
              </div>

              {/* Filters & Actions Bar */}
              <div className="rounded-2xl border border-border bg-card p-4 shadow-xs flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search super admins by name or email..."
                    value={adminSearch}
                    onChange={(e) => setAdminSearch(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && fetchAdmins()}
                    className="w-full pl-9 pr-4 py-2 bg-background border border-input rounded-xl text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary transition"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={adminRoleFilter}
                    onChange={(e) => setAdminRoleFilter(e.target.value)}
                    className="bg-background border border-input rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary transition"
                  >
                    <option value="">All Roles</option>
                    <option value="SUPER_ADMIN">Super Admin</option>
                    <option value="OPERATOR">Operator</option>
                    <option value="AUDITOR">Auditor</option>
                  </select>

                  <select
                    value={adminStatusFilter}
                    onChange={(e) => setAdminStatusFilter(e.target.value)}
                    className="bg-background border border-input rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary transition"
                  >
                    <option value="">All Statuses</option>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>

                  <button
                    onClick={fetchAdmins}
                    disabled={adminsLoading}
                    className="p-2 border border-input bg-background hover:bg-muted text-muted-foreground hover:text-foreground rounded-xl transition cursor-pointer"
                    title="Refresh Admins"
                  >
                    <RefreshCw className={cn('w-4 h-4', adminsLoading && 'animate-spin')} />
                  </button>
                </div>
              </div>

              {/* Admins Data Table */}
              <div className="rounded-2xl border border-border bg-card shadow-xs overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-muted/50 text-muted-foreground border-b border-border">
                      <tr>
                        <th className="py-3 px-4 font-semibold">Administrator</th>
                        <th className="py-3 px-4 font-semibold">Role</th>
                        <th className="py-3 px-4 font-semibold">Status</th>
                        <th className="py-3 px-4 font-semibold">Last Login</th>
                        <th className="py-3 px-4 font-semibold">Created At</th>
                        <th className="py-3 px-4 font-semibold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {adminsLoading ? (
                        <tr>
                          <td colSpan={6} className="py-12 text-center text-muted-foreground">
                            <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-primary" />
                            Loading Super Admins...
                          </td>
                        </tr>
                      ) : admins.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-12 text-center text-muted-foreground">
                            <Shield className="w-8 h-8 mx-auto mb-2 text-muted-foreground/60" />
                            No administrator accounts found. Click "Add Super Admin" to create one.
                          </td>
                        </tr>
                      ) : (
                        admins.map((adm) => (
                          <tr key={adm.id} className="hover:bg-muted/40 transition">
                            <td className="py-3.5 px-4">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs shrink-0">
                                  {adm.name.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                  <div className="font-semibold text-foreground flex items-center gap-1.5">
                                    {adm.name}
                                    {adm.id === admin.id && (
                                      <span className="text-[9px] bg-primary/20 text-primary px-1.5 py-0.2 rounded font-mono font-bold">
                                        YOU
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-[11px] text-muted-foreground mt-0.5">
                                    {adm.email}
                                  </div>
                                </div>
                              </div>
                            </td>

                            <td className="py-3.5 px-4">
                              <span
                                className={cn(
                                  'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold tracking-wide border',
                                  adm.role === 'SUPER_ADMIN'
                                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                                    : adm.role === 'OPERATOR'
                                    ? 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20'
                                    : 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20'
                                )}
                              >
                                {adm.role}
                              </span>
                            </td>

                            <td className="py-3.5 px-4">
                              <span
                                className={cn(
                                  'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold',
                                  adm.isActive
                                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                                    : 'bg-muted text-muted-foreground'
                                )}
                              >
                                {adm.isActive ? (
                                  <>
                                    <UserCheck className="w-3 h-3" /> Active
                                  </>
                                ) : (
                                  <>
                                    <UserX className="w-3 h-3" /> Inactive
                                  </>
                                )}
                              </span>
                            </td>

                            <td className="py-3.5 px-4 text-muted-foreground text-xs">
                              {adm.lastLoginAt ? new Date(adm.lastLoginAt).toLocaleString() : 'Never'}
                            </td>

                            <td className="py-3.5 px-4 text-muted-foreground text-xs">
                              {new Date(adm.createdAt).toLocaleDateString()}
                            </td>

                            <td className="py-3.5 px-4 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                {/* Edit Admin */}
                                <button
                                  onClick={() => {
                                    setSelectedAdmin(adm);
                                    setIsEditAdminOpen(true);
                                  }}
                                  className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition cursor-pointer"
                                  title="Edit Admin"
                                >
                                  <Edit className="w-4 h-4" />
                                </button>

                                {/* Delete Admin */}
                                <button
                                  onClick={() => {
                                    setSelectedAdmin(adm);
                                    setIsDeleteAdminOpen(true);
                                  }}
                                  disabled={adm.id === admin.id}
                                  className={cn(
                                    'p-1.5 rounded-lg transition',
                                    adm.id === admin.id
                                      ? 'text-muted-foreground/30 cursor-not-allowed'
                                      : 'text-muted-foreground hover:text-destructive hover:bg-destructive/10 cursor-pointer'
                                  )}
                                  title={
                                    adm.id === admin.id
                                      ? 'Cannot delete your own account'
                                      : 'Delete Admin'
                                  }
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* TAB 3: FLEET HEALTH                                            */}
          {/* ============================================================== */}
          {tab === 'health' && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-border bg-card p-6 shadow-xs">
                <div className="flex items-center justify-between pb-4 border-b border-border mb-4">
                  <div>
                    <h3 className="text-base font-semibold text-foreground">
                      PostgreSQL Database Cluster
                    </h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Single Shared Multi-Tenant Database Health & Latency
                    </p>
                  </div>
                  <button
                    onClick={fetchMasterHealth}
                    className="p-2 border border-input rounded-xl hover:bg-muted text-muted-foreground transition cursor-pointer"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-4 rounded-xl bg-muted/40 border border-border">
                    <span className="text-xs font-semibold text-muted-foreground block">
                      Connection Status
                    </span>
                    <span className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-1 block">
                      {masterHealth?.status || 'UNKNOWN'}
                    </span>
                  </div>

                  <div className="p-4 rounded-xl bg-muted/40 border border-border">
                    <span className="text-xs font-semibold text-muted-foreground block">
                      Query Ping Latency
                    </span>
                    <span className="text-xl font-bold text-foreground mt-1 block font-mono">
                      {masterHealth?.latencyMs !== undefined && masterHealth.latencyMs >= 0
                        ? `${masterHealth.latencyMs} ms`
                        : 'N/A'}
                    </span>
                  </div>

                  <div className="p-4 rounded-xl bg-muted/40 border border-border">
                    <span className="text-xs font-semibold text-muted-foreground block">
                      Active Company Tenants
                    </span>
                    <span className="text-xl font-bold text-foreground mt-1 block">
                      {masterHealth?.activeTenants ?? 0}
                    </span>
                  </div>
                </div>
              </div>

              {/* Security Architecture Card */}
              <div className="rounded-2xl border border-border bg-card p-6 shadow-xs space-y-4">
                <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
                  <Shield className="w-4 h-4 text-primary" />
                  Single Database Multi-Tenant Security & Isolation
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="p-3.5 rounded-xl border border-border bg-muted/30">
                    <span className="font-semibold text-foreground block mb-1">
                      Tenant ID Data Partitioning
                    </span>
                    <p className="text-muted-foreground leading-relaxed">
                      All tables contain a foreign key <code>tenant_id</code> referencing companies.
                      Prisma Client extensions enforce strict tenant query scoping across all
                      operations.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl border border-border bg-muted/30">
                    <span className="font-semibold text-foreground block mb-1">
                      Cryptographic Cross-Tenant Guard
                    </span>
                    <p className="text-muted-foreground leading-relaxed">
                      Tenant JWTs embed tenant slug and are cryptographically verified to block
                      foreign company database access.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* TAB 4: CENTRAL AUDIT TRAIL                                     */}
          {/* ============================================================== */}
          {tab === 'audit' && (
            <div className="rounded-2xl border border-border bg-card shadow-xs overflow-hidden">
              <div className="p-4 border-b border-border flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-foreground">
                    Master Administrative Audit Trail
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Immutable trail of all Super Admin cluster events
                  </p>
                </div>
                <button
                  onClick={fetchAuditLogs}
                  disabled={auditLoading}
                  className="p-2 border border-input rounded-xl hover:bg-muted text-muted-foreground transition cursor-pointer"
                >
                  <RefreshCw className={cn('w-4 h-4', auditLoading && 'animate-spin')} />
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-muted/50 text-muted-foreground border-b border-border">
                    <tr>
                      <th className="py-3 px-4 font-semibold">Action</th>
                      <th className="py-3 px-4 font-semibold">Admin / IP</th>
                      <th className="py-3 px-4 font-semibold">Details</th>
                      <th className="py-3 px-4 font-semibold">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {auditLoading ? (
                      <tr>
                        <td colSpan={4} className="py-12 text-center text-muted-foreground">
                          <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-primary" />
                          Loading audit trail...
                        </td>
                      </tr>
                    ) : auditLogs.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="py-12 text-center text-muted-foreground">
                          No audit entries recorded yet.
                        </td>
                      </tr>
                    ) : (
                      auditLogs.map((log) => (
                        <tr key={log.id} className="hover:bg-muted/40 transition">
                          <td className="py-3 px-4 font-mono font-semibold text-primary">
                            {log.action}
                          </td>
                          <td className="py-3 px-4 text-foreground">
                            <div>{log.admin ? `${log.admin.name} (${log.admin.role})` : 'System'}</div>
                            <div className="text-[10px] text-muted-foreground font-mono">
                              {log.ipAddress || 'unknown IP'}
                            </div>
                          </td>
                          <td className="py-3 px-4 text-[11px] font-mono text-muted-foreground max-w-xs truncate">
                            {log.details ? JSON.stringify(log.details) : '-'}
                          </td>
                          <td className="py-3 px-4 text-muted-foreground text-[11px]">
                            {new Date(log.createdAt).toLocaleString()}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ============================================================== */}
      {/* MODALS                                                         */}
      {/* ============================================================== */}

      {/* Company Modals */}
      <ProvisionCompanyModal
        isOpen={isProvisionOpen}
        onClose={() => setIsProvisionOpen(false)}
        onSuccess={() => {
          fetchCompanies();
          fetchMasterHealth();
        }}
      />

      <CompanyDetailsModal
        company={selectedCompany}
        isOpen={isDetailsOpen}
        onClose={() => setIsDetailsOpen(false)}
        onOpenTenantAdmins={() => setIsTenantAdminsOpen(true)}
      />

      <ManageTenantAdminsModal
        company={selectedCompany}
        isOpen={isTenantAdminsOpen}
        onClose={() => setIsTenantAdminsOpen(false)}
      />

      <EditCompanyModal
        company={selectedCompany}
        isOpen={isEditCompanyOpen}
        onClose={() => setIsEditCompanyOpen(false)}
        onSuccess={fetchCompanies}
      />

      <SuspendCompanyModal
        company={selectedCompany}
        isOpen={isSuspendOpen}
        onClose={() => setIsSuspendOpen(false)}
        onSuccess={fetchCompanies}
      />

      <DeleteCompanyModal
        company={selectedCompany}
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onSuccess={() => {
          fetchCompanies();
          fetchMasterHealth();
        }}
      />

      {/* Super Admin User Modals */}
      <CreateAdminModal
        isOpen={isCreateAdminOpen}
        onClose={() => setIsCreateAdminOpen(false)}
        onSuccess={fetchAdmins}
      />

      <EditAdminModal
        admin={selectedAdmin}
        isOpen={isEditAdminOpen}
        onClose={() => setIsEditAdminOpen(false)}
        onSuccess={fetchAdmins}
      />

      <DeleteAdminModal
        admin={selectedAdmin}
        currentAdminId={admin.id}
        isOpen={isDeleteAdminOpen}
        onClose={() => setIsDeleteAdminOpen(false)}
        onSuccess={fetchAdmins}
      />
    </div>
  );
}
