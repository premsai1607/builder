import { useState, useEffect } from 'react';
import { Navigate, Link } from 'react-router-dom';
import {
  Shield,
  Database,
  Building2,
  Plus,
  Search,
  Filter,
  RefreshCw,
  LogOut,
  ExternalLink,
  Activity,
  CheckCircle2,
  AlertTriangle,
  Clock,
  MoreVertical,
  Trash2,
  Eye,
  Server,
  Layers,
  ArrowUpRight,
  HardDrive
} from 'lucide-react';
import { useSuperAdmin } from '@/context/SuperAdminContext';
import { superAdminApi, type Company, type AuditLog } from '@/services/superAdminApi';
import { ProvisionCompanyModal } from './ProvisionCompanyModal';
import { CompanyDetailsModal } from './CompanyDetailsModal';
import { SuspendCompanyModal, DeleteCompanyModal } from './ActionModals';
import { toast } from 'sonner';

type ActiveTab = 'companies' | 'health' | 'audit';

export function SuperAdminDashboard() {
  const { admin, logout } = useSuperAdmin();

  const [tab, setTab] = useState<ActiveTab>('companies');
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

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
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Top Navigation Bar */}
      <header className="border-b border-slate-800 bg-slate-900/90 backdrop-blur-md sticky top-0 z-30 px-4 sm:px-8 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-bold text-white tracking-tight">Super Admin Console</h1>
              <span className="text-[10px] bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 px-2 py-0.5 rounded-full font-mono font-medium">
                MASTER
              </span>
            </div>
            <p className="text-[11px] text-slate-400">Multi-Tenant Dedicated PostgreSQL Cluster</p>
          </div>
        </div>

        {/* Master Database Status Badge & User Controls */}
        <div className="flex items-center gap-3">
          {masterHealth && (
            <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-slate-950/80 border border-slate-800 rounded-full text-xs">
              <span
                className={`w-2 h-2 rounded-full ${
                  masterHealth.status === 'UP' ? 'bg-emerald-400 animate-pulse' : 'bg-red-500'
                }`}
              />
              <span className="text-slate-400">Master DB:</span>
              <strong className="text-slate-200">{masterHealth.status}</strong>
              <span className="text-[10px] text-slate-500 font-mono">({masterHealth.latencyMs}ms)</span>
            </div>
          )}

          <Link
            to="/login"
            className="hidden md:flex items-center gap-1.5 text-xs text-slate-400 hover:text-white px-3 py-1.5 rounded-xl border border-slate-800 hover:bg-slate-800 transition"
          >
            <span>Tenant App</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>

          <div className="flex items-center gap-2 pl-3 border-l border-slate-800">
            <div className="text-right hidden sm:block">
              <div className="text-xs font-semibold text-white">{admin.name}</div>
              <div className="text-[10px] text-emerald-400 font-mono">{admin.email}</div>
            </div>
            <button
              onClick={logout}
              className="p-2 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded-xl transition cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto space-y-6">
        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
          <button
            onClick={() => setTab('companies')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer flex items-center gap-2 ${
              tab === 'companies'
                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Building2 className="w-4 h-4" />
            <span>Companies & Databases</span>
            <span className="px-1.5 py-0.5 rounded-md bg-slate-800 text-[10px] text-slate-300">
              {companies.length}
            </span>
          </button>

          <button
            onClick={() => setTab('health')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer flex items-center gap-2 ${
              tab === 'health'
                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Server className="w-4 h-4" />
            <span>Master DB & Fleet Health</span>
          </button>

          <button
            onClick={() => setTab('audit')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer flex items-center gap-2 ${
              tab === 'audit'
                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>Central Audit Trail</span>
          </button>
        </div>

        {/* ============================================================== */}
        {/* TAB 1: COMPANIES & DATABASES                                    */}
        {/* ============================================================== */}
        {tab === 'companies' && (
          <div className="space-y-6">
            {/* KPI Cards Row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4">
                <div className="text-slate-400 text-xs font-medium">Total Registered</div>
                <div className="text-2xl font-bold text-white mt-1">{companies.length}</div>
                <div className="text-[11px] text-slate-500 mt-0.5">Separate PostgreSQL DBs</div>
              </div>

              <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4">
                <div className="text-slate-400 text-xs font-medium">Active Tenants</div>
                <div className="text-2xl font-bold text-emerald-400 mt-1">{activeCount}</div>
                <div className="text-[11px] text-slate-500 mt-0.5">Online & serving requests</div>
              </div>

              <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4">
                <div className="text-slate-400 text-xs font-medium">Suspended</div>
                <div className="text-2xl font-bold text-amber-400 mt-1">{suspendedCount}</div>
                <div className="text-[11px] text-slate-500 mt-0.5">Access blocked</div>
              </div>

              <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4">
                <div className="text-slate-400 text-xs font-medium">Database Isolation</div>
                <div className="text-2xl font-bold text-cyan-400 mt-1">100%</div>
                <div className="text-[11px] text-slate-500 mt-0.5">Physical isolation</div>
              </div>
            </div>

            {/* Filter and Action Bar */}
            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
              <div className="flex items-center gap-2 flex-1 max-w-md">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && fetchCompanies()}
                    placeholder="Search by company name or slug..."
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition"
                  />
                </div>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-emerald-500 transition cursor-pointer"
                >
                  <option value="">All Statuses</option>
                  <option value="ACTIVE">Active</option>
                  <option value="SUSPENDED">Suspended</option>
                  <option value="PROVISIONING">Provisioning</option>
                </select>
                <button
                  onClick={fetchCompanies}
                  className="p-2 text-slate-400 hover:text-white bg-slate-900 border border-slate-800 rounded-xl hover:bg-slate-800 transition cursor-pointer"
                  title="Refresh"
                >
                  <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                </button>
              </div>

              <button
                onClick={() => setIsProvisionOpen(true)}
                className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold px-4 py-2 rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 transition cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Provision New Company</span>
              </button>
            </div>

            {/* Companies Data Table */}
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-950/80 text-slate-400 border-b border-slate-800">
                    <tr>
                      <th className="py-3 px-4 font-semibold">Company & Slug</th>
                      <th className="py-3 px-4 font-semibold">Dedicated Database</th>
                      <th className="py-3 px-4 font-semibold">Plan</th>
                      <th className="py-3 px-4 font-semibold">Primary Admin</th>
                      <th className="py-3 px-4 font-semibold">Status</th>
                      <th className="py-3 px-4 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {loading ? (
                      <tr>
                        <td colSpan={6} className="py-12 text-center text-slate-500">
                          <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-emerald-400" />
                          Loading multi-tenant companies...
                        </td>
                      </tr>
                    ) : companies.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-12 text-center text-slate-500">
                          <Building2 className="w-8 h-8 mx-auto mb-2 text-slate-600" />
                          No companies found. Click "Provision New Company" to get started.
                        </td>
                      </tr>
                    ) : (
                      companies.map((company) => (
                        <tr key={company.id} className="hover:bg-slate-800/40 transition">
                          <td className="py-3.5 px-4">
                            <div className="font-semibold text-white">{company.name}</div>
                            <div className="text-[11px] font-mono text-emerald-400 mt-0.5">
                              {company.slug}
                            </div>
                          </td>

                          <td className="py-3.5 px-4 font-mono text-slate-300">
                            <div className="flex items-center gap-1.5">
                              <Database className="w-3.5 h-3.5 text-cyan-400" />
                              <span className="font-semibold">{company.dbName}</span>
                            </div>
                            <div className="text-[10px] text-slate-500 mt-0.5">
                              {company.dbHost}:{company.dbPort}
                            </div>
                          </td>

                          <td className="py-3.5 px-4">
                            <span className="px-2 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-[10px] font-semibold text-slate-300">
                              {company.plan}
                            </span>
                          </td>

                          <td className="py-3.5 px-4 text-slate-300">
                            <div>{company.adminEmail}</div>
                            <div className="text-[10px] text-slate-500">Max users: {company.maxUsers}</div>
                          </td>

                          <td className="py-3.5 px-4">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold flex items-center gap-1.5 w-fit ${
                                company.status === 'ACTIVE'
                                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                                  : company.status === 'SUSPENDED'
                                  ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                                  : 'bg-red-500/10 text-red-400 border border-red-500/30'
                              }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  company.status === 'ACTIVE'
                                    ? 'bg-emerald-400'
                                    : company.status === 'SUSPENDED'
                                    ? 'bg-amber-400'
                                    : 'bg-red-400'
                                }`}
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
                                className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition cursor-pointer"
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
                                  className="p-1.5 text-amber-400 hover:bg-amber-500/10 rounded-lg transition cursor-pointer"
                                  title="Suspend Company"
                                >
                                  <AlertTriangle className="w-4 h-4" />
                                </button>
                              ) : (
                                <button
                                  onClick={() => handleActivate(company)}
                                  className="p-1.5 text-emerald-400 hover:bg-emerald-500/10 rounded-lg transition cursor-pointer"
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
                                className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition cursor-pointer"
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
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400">
                    <Server className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-white">Master PostgreSQL Database</h3>
                    <p className="text-xs text-slate-400">Centralized tenant registry and orchestrator</p>
                  </div>
                </div>
                <button
                  onClick={fetchMasterHealth}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 rounded-xl transition flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Ping Master DB
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-800">
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                  <div className="text-xs text-slate-400">Database Status</div>
                  <div className="text-xl font-bold text-emerald-400 mt-1 flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                    {masterHealth?.status ?? 'ONLINE'}
                  </div>
                </div>

                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                  <div className="text-xs text-slate-400">Query Latency</div>
                  <div className="text-xl font-bold text-white mt-1">
                    {masterHealth?.latencyMs ?? 2} ms
                  </div>
                </div>

                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                  <div className="text-xs text-slate-400">Active Tenant DBs</div>
                  <div className="text-xl font-bold text-cyan-400 mt-1">
                    {masterHealth?.activeTenants ?? companies.length}
                  </div>
                </div>
              </div>
            </div>

            {/* Architectural Highlights */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <h4 className="text-sm font-semibold text-white mb-3">Multi-Tenancy Architecture Specifications</h4>
              <ul className="space-y-2 text-xs text-slate-300">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span><strong>Physical Database Isolation:</strong> Each company operates within its own dedicated PostgreSQL database with completely independent schemas.</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span><strong>Dynamic Connection Pooling:</strong> Tenant connections are cached in an LRU pool with automated idle eviction to prevent port exhaustion.</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span><strong>Cross-Tenant Attack Prevention:</strong> Tenant JWT tokens are bound to company slug; requests targeting foreign tenants are rejected with HTTP 403.</span>
                </li>
              </ul>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 3: CENTRALIZED AUDIT TRAIL                                  */}
        {/* ============================================================== */}
        {tab === 'audit' && (
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-white">Centralized Administrative Audit Logs</h3>
                <p className="text-xs text-slate-400">Immutable record of all Super Admin actions</p>
              </div>
              <button
                onClick={fetchAuditLogs}
                className="p-2 text-slate-400 hover:text-white bg-slate-950 border border-slate-800 rounded-xl hover:bg-slate-800 transition cursor-pointer"
                title="Refresh logs"
              >
                <RefreshCw className={`w-4 h-4 ${auditLoading ? 'animate-spin' : ''}`} />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950/80 text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-4 font-semibold">Action</th>
                    <th className="py-3 px-4 font-semibold">Admin Actor</th>
                    <th className="py-3 px-4 font-semibold">Target Company</th>
                    <th className="py-3 px-4 font-semibold">Details</th>
                    <th className="py-3 px-4 font-semibold">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono">
                  {auditLoading ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-500 font-sans">
                        Loading audit logs...
                      </td>
                    </tr>
                  ) : auditLogs.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-500 font-sans">
                        No audit events recorded yet.
                      </td>
                    </tr>
                  ) : (
                    auditLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-800/40 transition">
                        <td className="py-3 px-4">
                          <span className="px-2 py-0.5 rounded-full bg-slate-800 text-[10px] font-bold text-emerald-400 border border-slate-700">
                            {log.action}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-slate-300">
                          {log.admin ? log.admin.name || log.admin.email : 'System'}
                        </td>
                        <td className="py-3 px-4 text-slate-300">
                          {log.company ? `${log.company.name} (${log.company.slug})` : '-'}
                        </td>
                        <td className="py-3 px-4 text-[11px] text-slate-400 max-w-xs truncate">
                          {log.details ? JSON.stringify(log.details) : '-'}
                        </td>
                        <td className="py-3 px-4 text-slate-500 text-[11px] font-sans">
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
