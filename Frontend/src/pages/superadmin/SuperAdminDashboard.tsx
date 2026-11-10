import { useState, useEffect } from 'react';
import { Navigate, Link } from 'react-router-dom';
import {
  Shield,
  Database,
  Building2,
  Plus,
  Search,
  RefreshCw,
  LogOut,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Trash2,
  Eye,
  Server,
  ChevronLeft,
  ChevronRight,
  Menu,
  X
} from 'lucide-react';
import { useSuperAdmin } from '@/context/SuperAdminContext';
import { superAdminApi, type Company, type AuditLog } from '@/services/superAdminApi';
import { ProvisionCompanyModal } from './ProvisionCompanyModal';
import { CompanyDetailsModal } from './CompanyDetailsModal';
import { SuspendCompanyModal, DeleteCompanyModal } from './ActionModals';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

type ActiveTab = 'companies' | 'health' | 'audit';

export function SuperAdminDashboard() {
  const { admin, logout } = useSuperAdmin();

  const [tab, setTab] = useState<ActiveTab>('companies');
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Health state
  const [masterHealth, setMasterHealth] = useState<{
    status: string;
    latencyMs: number;
    activeTenants: number;
  } | null>(null);

  // Audit logs state
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [auditLoading, setAuditLoading] = useState(false);

  // Modals
  const [isProvisionOpen, setIsProvisionOpen] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isSuspendOpen, setIsSuspendOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  if (!admin) {
    return <Navigate to="/superadmin/login" replace />;
  }

  // Load companies & master health on mount
  useEffect(() => {
    fetchCompanies();
    fetchMasterHealth();
  }, [statusFilter]);

  // Load audit logs when switching to audit tab
  useEffect(() => {
    if (tab === 'audit') {
      fetchAuditLogs();
    }
  }, [tab]);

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

  async function fetchMasterHealth() {
    try {
      const res = await superAdminApi.getMasterHealth();
      setMasterHealth(res);
    } catch {
      setMasterHealth({ status: 'DOWN', latencyMs: 0, activeTenants: 0 });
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

  async function handleActivate(comp: Company) {
    try {
      await superAdminApi.activateCompany(comp.slug);
      toast.success(`Company "${comp.name}" activated`);
      fetchCompanies();
    } catch (err: any) {
      toast.error(err.message || 'Failed to activate company');
    }
  }

  const activeCount = companies.filter((c) => c.status === 'ACTIVE').length;
  const suspendedCount = companies.filter((c) => c.status === 'SUSPENDED').length;

  return (
    <div className="min-h-screen bg-background text-foreground flex">
      {/* ============================================================== */}
      {/* DESKTOP SIDEBAR (Admin UI Style)                                */}
      {/* ============================================================== */}
      <aside
        className={cn(
          'sticky top-0 hidden h-screen shrink-0 flex-col border-r border-border bg-card transition-[width] duration-200 lg:flex z-30',
          sidebarCollapsed ? 'w-[76px]' : 'w-64'
        )}
      >
        {/* Brand Header */}
        <div className={cn('flex h-14 items-center gap-3 px-4 border-b border-border', sidebarCollapsed && 'justify-center px-2')}>
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-xs font-bold text-primary-foreground shadow-xs">
            BP
          </span>
          {sidebarCollapsed ? null : (
            <div>
              <span className="block text-sm font-semibold tracking-tight">BuildPro</span>
              <span className="block text-[11px] text-muted-foreground font-mono">Master Console</span>
            </div>
          )}
        </div>

        {/* Sidebar Nav Items */}
        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4" aria-label="Super Admin Navigation">
          <div>
            {!sidebarCollapsed && (
              <p className="px-3 pb-1.5 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                Fleet Management
              </p>
            )}
            <ul className="space-y-1">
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
                      <span className={cn(
                        'text-[10px] px-1.5 py-0.5 rounded-full font-mono',
                        tab === 'companies' ? 'bg-primary-foreground/20 text-primary-foreground' : 'bg-muted text-muted-foreground'
                      )}>
                        {companies.length}
                      </span>
                    </div>
                  )}
                </button>
              </li>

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
                  <Shield size={18} />
                  {!sidebarCollapsed && <span>Company Admins</span>}
                </Link>
              </li>

              <li>
                <Link
                  to="/login"
                  className={cn(
                    'flex min-h-10 w-full items-center gap-3 rounded-xl px-3 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors',
                    sidebarCollapsed && 'justify-center px-0'
                  )}
                  title="Tenant Portal Login"
                >
                  <ExternalLink size={18} />
                  {!sidebarCollapsed && <span>Tenant Portal</span>}
                </Link>
              </li>
            </ul>
          </div>
        </nav>

        {/* Super Admin User Info & Collapse Toggle */}
        <div className="border-t border-border p-3 space-y-2">
          {!sidebarCollapsed ? (
            <div className="flex items-center justify-between p-2 rounded-xl bg-muted/50 border border-border">
              <div className="flex items-center gap-2 overflow-hidden">
                <div className="h-8 w-8 rounded-lg bg-primary/10 border border-primary/20 text-primary flex items-center justify-center shrink-0">
                  <Shield className="w-4 h-4" />
                </div>
                <div className="truncate">
                  <p className="text-xs font-semibold text-foreground truncate">{admin.name}</p>
                  <p className="text-[10px] text-muted-foreground font-mono truncate">{admin.email}</p>
                </div>
              </div>
              <button
                onClick={logout}
                className="p-1.5 text-muted-foreground hover:text-destructive rounded-lg hover:bg-muted transition cursor-pointer"
                title="Sign Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <button
                onClick={logout}
                className="p-2 text-muted-foreground hover:text-destructive rounded-lg hover:bg-muted transition cursor-pointer"
                title="Sign Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className={cn(
              'flex w-full items-center gap-2 rounded-lg py-1.5 text-xs text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer',
              sidebarCollapsed ? 'justify-center' : 'px-3'
            )}
          >
            {sidebarCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
            {!sidebarCollapsed && <span>Collapse sidebar</span>}
          </button>
        </div>
      </aside>

      {/* ============================================================== */}
      {/* MAIN CONTAINER                                                 */}
      {/* ============================================================== */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* TopBar (matching BuildPro TopBar) */}
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-border bg-card/90 px-4 sm:px-6 backdrop-blur-md">
          <div className="flex items-center gap-3">
            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-1.5 text-muted-foreground hover:text-foreground rounded-lg hover:bg-muted cursor-pointer"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-semibold tracking-tight text-foreground">
                  {tab === 'companies' && 'Companies & PostgreSQL Databases'}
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
                <span className="text-muted-foreground">Master DB:</span>
                <strong className="text-foreground font-semibold">{masterHealth.status}</strong>
                <span className="text-[10px] text-muted-foreground font-mono">({masterHealth.latencyMs}ms)</span>
              </div>
            )}

            <button
              onClick={() => setIsProvisionOpen(true)}
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-xs px-3.5 py-1.5 rounded-xl shadow-xs transition flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Provision Company</span>
              <span className="sm:hidden">New</span>
            </button>
          </div>
        </header>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-card border-b border-border p-4 space-y-2">
            <button
              onClick={() => { setTab('companies'); setMobileMenuOpen(false); }}
              className={cn(
                'w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium',
                tab === 'companies' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted'
              )}
            >
              <Building2 size={16} />
              <span>Companies & Databases</span>
            </button>
            <button
              onClick={() => { setTab('health'); setMobileMenuOpen(false); }}
              className={cn(
                'w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium',
                tab === 'health' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted'
              )}
            >
              <Server size={16} />
              <span>Fleet Health</span>
            </button>
            <button
              onClick={() => { setTab('audit'); setMobileMenuOpen(false); }}
              className={cn(
                'w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium',
                tab === 'audit' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted'
              )}
            >
              <Clock size={16} />
              <span>Central Audit Trail</span>
            </button>
            <div className="pt-2 border-t border-border flex justify-between items-center text-xs">
              <span className="text-muted-foreground">{admin.email}</span>
              <button onClick={logout} className="text-destructive font-semibold">Sign Out</button>
            </div>
          </div>
        )}

        {/* Content Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          {/* ============================================================== */}
          {/* TAB 1: COMPANIES & DATABASES                                    */}
          {/* ============================================================== */}
          {tab === 'companies' && (
            <div className="space-y-6">
              {/* Stat Cards (Admin UI Card Style) */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="rounded-2xl border border-border bg-card p-4 shadow-xs">
                  <div className="text-xs font-medium text-muted-foreground">Total Companies</div>
                  <div className="text-2xl font-bold tracking-tight text-foreground mt-1">{companies.length}</div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">Physical PostgreSQL DBs</div>
                </div>

                <div className="rounded-2xl border border-border bg-card p-4 shadow-xs">
                  <div className="text-xs font-medium text-muted-foreground">Active Tenants</div>
                  <div className="text-2xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400 mt-1">{activeCount}</div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">Online & isolated</div>
                </div>

                <div className="rounded-2xl border border-border bg-card p-4 shadow-xs">
                  <div className="text-xs font-medium text-muted-foreground">Suspended</div>
                  <div className="text-2xl font-bold tracking-tight text-amber-600 dark:text-amber-400 mt-1">{suspendedCount}</div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">Access blocked</div>
                </div>

                <div className="rounded-2xl border border-border bg-card p-4 shadow-xs">
                  <div className="text-xs font-medium text-muted-foreground">Data Isolation</div>
                  <div className="text-2xl font-bold tracking-tight text-primary mt-1">100%</div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">Database-per-tenant</div>
                </div>
              </div>

              {/* Filter and Action Bar */}
              <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
                <div className="flex items-center gap-2 flex-1 max-w-md">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && fetchCompanies()}
                      placeholder="Search company name or slug..."
                      className="w-full h-10 rounded-xl border border-input bg-background pl-9 pr-3 text-xs shadow-xs placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary transition"
                    />
                  </div>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="h-10 rounded-xl border border-input bg-background px-3 text-xs shadow-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary transition cursor-pointer"
                  >
                    <option value="">All Statuses</option>
                    <option value="ACTIVE">Active</option>
                    <option value="SUSPENDED">Suspended</option>
                    <option value="PROVISIONING">Provisioning</option>
                  </select>
                  <button
                    onClick={fetchCompanies}
                    className="h-10 w-10 flex items-center justify-center text-muted-foreground hover:text-foreground bg-background border border-input rounded-xl hover:bg-muted transition cursor-pointer shadow-xs shrink-0"
                    title="Refresh"
                  >
                    <RefreshCw className={cn('w-4 h-4', loading && 'animate-spin')} />
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsProvisionOpen(true)}
                    className="bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-semibold px-4 py-2.5 rounded-xl shadow-xs transition flex items-center justify-center gap-2 cursor-pointer w-full sm:w-auto"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Register New Company</span>
                  </button>
                </div>
              </div>

              {/* Companies Data Table */}
              <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-xs">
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
                            Loading multi-tenant company databases...
                          </td>
                        </tr>
                      ) : companies.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-12 text-center text-muted-foreground">
                            <Building2 className="w-8 h-8 mx-auto mb-2 text-muted-foreground/50" />
                            <p className="font-medium text-foreground">No companies found</p>
                            <p className="text-xs text-muted-foreground mt-0.5">
                              Click "+ Register New Company" to create your first tenant.
                            </p>
                          </td>
                        </tr>
                      ) : (
                        companies.map((company) => (
                          <tr key={company.id} className="hover:bg-muted/30 transition">
                            <td className="py-3.5 px-4">
                              <div className="font-semibold text-foreground">{company.name}</div>
                              <div className="text-[11px] font-mono text-primary mt-0.5">
                                {company.slug}
                              </div>
                            </td>

                            <td className="py-3.5 px-4 font-mono">
                              <div className="flex items-center gap-1.5 text-foreground font-semibold" title={company.id}>
                                <Database className="w-3.5 h-3.5 text-primary" />
                                <span className="font-semibold text-primary">{company.id ? `${company.id.slice(0, 13)}...` : 'Shared DB'}</span>
                              </div>
                              <div className="text-[10px] text-muted-foreground mt-0.5">
                                Shared Database
                              </div>
                            </td>

                            <td className="py-3.5 px-4">
                              <span className="px-2.5 py-0.5 rounded-full bg-muted border border-border text-[10px] font-semibold text-foreground">
                                {company.plan}
                              </span>
                            </td>

                            <td className="py-3.5 px-4">
                              <div className="text-foreground">{company.adminEmail}</div>
                              <div className="text-[10px] text-muted-foreground">Limit: {company.maxUsers} users</div>
                            </td>

                            <td className="py-3.5 px-4">
                              <span
                                className={cn(
                                  'px-2.5 py-0.5 rounded-full text-[10px] font-semibold flex items-center gap-1.5 w-fit border',
                                  company.status === 'ACTIVE'
                                    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800'
                                    : company.status === 'SUSPENDED'
                                    ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400 border-amber-200 dark:border-amber-800'
                                    : 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400 border-rose-200 dark:border-rose-800'
                                )}
                              >
                                <span
                                  className={cn(
                                    'w-1.5 h-1.5 rounded-full',
                                    company.status === 'ACTIVE'
                                      ? 'bg-emerald-500'
                                      : company.status === 'SUSPENDED'
                                      ? 'bg-amber-500'
                                      : 'bg-rose-500'
                                  )}
                                />
                                {company.status}
                              </span>
                            </td>

                            <td className="py-3.5 px-4 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                {/* Inspect Details */}
                                <button
                                  onClick={() => {
                                    setSelectedCompany(company);
                                    setIsDetailsOpen(true);
                                  }}
                                  className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition cursor-pointer"
                                  title="Inspect Database & Stats"
                                >
                                  <Eye className="w-4 h-4" />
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
          {/* TAB 2: MASTER DATABASE & FLEET HEALTH                           */}
          {/* ============================================================== */}
          {tab === 'health' && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-border bg-card p-6 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-primary/10 border border-primary/20 rounded-xl text-primary">
                      <Server className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-base font-semibold text-foreground">Master PostgreSQL Database</h3>
                      <p className="text-xs text-muted-foreground">Central tenant registry & connection orchestrator</p>
                    </div>
                  </div>
                  <button
                    onClick={fetchMasterHealth}
                    className="px-3.5 py-1.5 bg-muted hover:bg-muted/80 text-xs font-semibold text-foreground rounded-xl transition flex items-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Ping Master DB
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-border">
                  <div className="bg-muted/30 p-4 rounded-xl border border-border">
                    <div className="text-xs text-muted-foreground">Cluster Status</div>
                    <div className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-1 flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                      {masterHealth?.status ?? 'ONLINE'}
                    </div>
                  </div>

                  <div className="bg-muted/30 p-4 rounded-xl border border-border">
                    <div className="text-xs text-muted-foreground">Query Latency</div>
                    <div className="text-xl font-bold text-foreground mt-1">
                      {masterHealth?.latencyMs ?? 2} ms
                    </div>
                  </div>

                  <div className="bg-muted/30 p-4 rounded-xl border border-border">
                    <div className="text-xs text-muted-foreground">Active Tenant DBs</div>
                    <div className="text-xl font-bold text-primary mt-1">
                      {masterHealth?.activeTenants ?? companies.length}
                    </div>
                  </div>
                </div>
              </div>

              {/* Architectural Highlights */}
              <div className="rounded-2xl border border-border bg-card p-6 shadow-xs">
                <h4 className="text-sm font-semibold text-foreground mb-3">Multi-Tenancy Architecture Specifications</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 rounded-xl border border-border bg-muted/20 space-y-1">
                    <div className="flex items-center gap-2 text-primary font-semibold text-xs">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>Physical DB Isolation</span>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Each company receives its own dedicated PostgreSQL database with isolated schema, tables, and credentials.
                    </p>
                  </div>

                  <div className="p-4 rounded-xl border border-border bg-muted/20 space-y-1">
                    <div className="flex items-center gap-2 text-primary font-semibold text-xs">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>LRU Pool Management</span>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Dynamically caches Prisma connections per tenant with automated idle eviction to prevent connection exhaustion.
                    </p>
                  </div>

                  <div className="p-4 rounded-xl border border-border bg-muted/20 space-y-1">
                    <div className="flex items-center gap-2 text-primary font-semibold text-xs">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>Cross-Tenant Shield</span>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Tenant JWTs embed tenant slug and are cryptographically verified to block foreign company database access.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* TAB 3: CENTRALIZED AUDIT TRAIL                                  */}
          {/* ============================================================== */}
          {tab === 'audit' && (
            <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-xs">
              <div className="p-4 border-b border-border flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-foreground">Administrative Audit Logs</h3>
                  <p className="text-xs text-muted-foreground">Immutable trail of all Super Admin cluster events</p>
                </div>
                <button
                  onClick={fetchAuditLogs}
                  className="p-2 text-muted-foreground hover:text-foreground bg-background border border-input rounded-xl hover:bg-muted transition cursor-pointer shadow-xs"
                  title="Refresh logs"
                >
                  <RefreshCw className={cn('w-4 h-4', auditLoading && 'animate-spin')} />
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-muted/50 text-muted-foreground border-b border-border">
                    <tr>
                      <th className="py-3 px-4 font-semibold">Action</th>
                      <th className="py-3 px-4 font-semibold">Admin Actor</th>
                      <th className="py-3 px-4 font-semibold">Target Company</th>
                      <th className="py-3 px-4 font-semibold">Metadata</th>
                      <th className="py-3 px-4 font-semibold">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {auditLoading ? (
                      <tr>
                        <td colSpan={5} className="py-8 text-center text-muted-foreground">
                          <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-primary" />
                          Loading audit trail...
                        </td>
                      </tr>
                    ) : auditLogs.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-8 text-center text-muted-foreground">
                          No audit events recorded yet.
                        </td>
                      </tr>
                    ) : (
                      auditLogs.map((log) => (
                        <tr key={log.id} className="hover:bg-muted/30 transition">
                          <td className="py-3 px-4">
                            <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20 text-[10px] font-mono font-semibold">
                              {log.action}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-foreground font-medium">
                            {log.admin ? log.admin.name || log.admin.email : 'System'}
                          </td>
                          <td className="py-3 px-4 text-foreground">
                            {log.company ? `${log.company.name} (${log.company.slug})` : '-'}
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

      {/* Modals */}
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
    </div>
  );
}
