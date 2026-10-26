import { useEffect, useState } from 'react';
import { X, Database, Server, Users, FolderKanban, Building, Activity, RefreshCw } from 'lucide-react';
import { superAdminApi, type Company } from '@/services/superAdminApi';

interface Props {
  company: Company | null;
  isOpen: boolean;
  onClose: () => void;
}

export function CompanyDetailsModal({ company, isOpen, onClose }: Props) {
  const [details, setDetails] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (company && isOpen) {
      loadDetails(company.slug);
    }
  }, [company, isOpen]);

  async function loadDetails(slug: string) {
    setLoading(true);
    try {
      const res = await superAdminApi.getCompany(slug);
      setDetails(res.data);
    } catch (err) {
      console.error('Failed to load company details:', err);
    } finally {
      setLoading(false);
    }
  }

  if (!isOpen || !company) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-xl shadow-2xl text-slate-100 flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-white">{company.name}</h2>
              <p className="text-xs font-mono text-emerald-400">Slug: {company.slug}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          {/* Health & Status Banner */}
          <div className="flex items-center justify-between p-3.5 bg-slate-950 border border-slate-800 rounded-xl">
            <div className="flex items-center gap-2.5">
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  company.status === 'ACTIVE'
                    ? 'bg-emerald-400 animate-pulse'
                    : company.status === 'SUSPENDED'
                    ? 'bg-amber-400'
                    : 'bg-red-400'
                }`}
              />
              <span className="text-xs font-medium text-slate-300">
                Company Status: <strong className="text-white">{company.status}</strong>
              </span>
            </div>

            <div className="flex items-center gap-2">
              {details?.health && (
                <span className="text-xs text-slate-400 flex items-center gap-1">
                  <Activity className="w-3.5 h-3.5 text-emerald-400" />
                  {details.health.status} ({details.health.latencyMs ?? 0}ms)
                </span>
              )}
              <button
                onClick={() => loadDetails(company.slug)}
                disabled={loading}
                className="p-1 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition"
                title="Refresh health"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          {/* Dedicated Database Connection Card */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
              <Server className="w-3.5 h-3.5 text-emerald-400" />
              Dedicated PostgreSQL Database
            </h4>
            <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-2.5 text-xs">
              <div className="flex justify-between items-center py-1 border-b border-slate-800/60">
                <span className="text-slate-400">Database Name:</span>
                <span className="font-mono text-emerald-300 font-semibold">{company.dbName}</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-slate-800/60">
                <span className="text-slate-400">Host & Port:</span>
                <span className="font-mono text-slate-200">
                  {company.dbHost}:{company.dbPort}
                </span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-slate-800/60">
                <span className="text-slate-400">Database User:</span>
                <span className="font-mono text-slate-200">{company.dbUser}</span>
              </div>
              <div className="flex justify-between items-center py-1">
                <span className="text-slate-400">Isolation Mode:</span>
                <span className="text-emerald-400 font-medium">Physical Database Isolation</span>
              </div>
            </div>
          </div>

          {/* Tenant Database Live Data Stats */}
          {details?.stats && (
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Live Data In Tenant Database
              </h4>
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3 text-center">
                  <Users className="w-4 h-4 text-emerald-400 mx-auto mb-1" />
                  <div className="text-lg font-bold text-white">{details.stats.userCount}</div>
                  <div className="text-[11px] text-slate-400">Total Users</div>
                </div>
                <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3 text-center">
                  <FolderKanban className="w-4 h-4 text-cyan-400 mx-auto mb-1" />
                  <div className="text-lg font-bold text-white">{details.stats.projectCount}</div>
                  <div className="text-[11px] text-slate-400">Total Projects</div>
                </div>
                <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3 text-center">
                  <Building className="w-4 h-4 text-purple-400 mx-auto mb-1" />
                  <div className="text-lg font-bold text-white">{details.stats.departmentCount}</div>
                  <div className="text-[11px] text-slate-400">Departments</div>
                </div>
              </div>
            </div>
          )}

          {/* Administrative Metadata */}
          <div className="text-xs text-slate-400 space-y-1">
            <p>
              Primary Admin: <span className="text-slate-200">{company.adminEmail}</span>
            </p>
            <p>
              Plan: <span className="text-slate-200 font-semibold">{company.plan}</span> (Max users:{' '}
              {company.maxUsers})
            </p>
            <p>
              Provisioned At: <span className="text-slate-200">{new Date(company.createdAt).toLocaleString()}</span>
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-800 flex items-center justify-between">
          <a
            href={`/login?slug=${company.slug}&email=${encodeURIComponent(company.adminEmail)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-emerald-400 hover:text-emerald-300 font-medium hover:underline flex items-center gap-1"
          >
            Launch Company Login Portal &rarr;
          </a>
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm bg-slate-800 hover:bg-slate-700 text-white rounded-xl transition cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
