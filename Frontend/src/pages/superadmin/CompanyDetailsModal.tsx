import { useEffect, useState } from 'react';
import { X, Database, Server, Users, FolderKanban, Building, Activity, RefreshCw, KeyRound } from 'lucide-react';
import { superAdminApi, type Company } from '@/services/superAdminApi';

interface Props {
  company: Company | null;
  isOpen: boolean;
  onClose: () => void;
  onOpenTenantAdmins?: () => void;
}

export function CompanyDetailsModal({ company, isOpen, onClose, onOpenTenantAdmins }: Props) {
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-card border border-border rounded-2xl w-full max-w-xl shadow-xl text-foreground flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 border border-primary/20 rounded-xl text-primary">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-foreground">{company.name}</h2>
              <p className="text-xs font-mono text-primary">Slug: {company.slug}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-muted-foreground hover:text-foreground rounded-lg hover:bg-muted transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          {/* Health & Status Banner */}
          <div className="flex items-center justify-between p-3.5 bg-muted/50 border border-border rounded-xl">
            <div className="flex items-center gap-2.5">
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  company.status === 'ACTIVE'
                    ? 'bg-emerald-500 animate-pulse'
                    : company.status === 'SUSPENDED'
                    ? 'bg-amber-500'
                    : 'bg-destructive'
                }`}
              />
              <span className="text-xs font-medium text-foreground">
                Company Status: <strong className="uppercase font-semibold">{company.status}</strong>
              </span>
            </div>

            <div className="flex items-center gap-2">
              {details?.health && (
                <span className="text-xs text-muted-foreground flex items-center gap-1 font-mono">
                  <Activity className="w-3.5 h-3.5 text-emerald-500" />
                  {details.health.status} ({details.health.latencyMs ?? 0}ms)
                </span>
              )}
              <button
                onClick={() => loadDetails(company.slug)}
                disabled={loading}
                className="p-1 text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition cursor-pointer"
                title="Refresh health"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          {/* Database & Tenant Isolation Card */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 flex items-center gap-1.5">
              <Server className="w-3.5 h-3.5 text-primary" />
              Tenant ID & Shared Database Info
            </h4>
            <div className="bg-muted/40 border border-border rounded-xl p-4 space-y-2.5 text-xs">
              <div className="flex justify-between items-center py-1 border-b border-border">
                <span className="text-muted-foreground">Tenant ID:</span>
                <span className="font-mono text-primary font-semibold">{company.id}</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-border">
                <span className="text-muted-foreground">Database:</span>
                <span className="font-mono text-foreground">Single Shared PostgreSQL Database</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-border">
                <span className="text-muted-foreground">Company Slug:</span>
                <span className="font-mono text-foreground">{company.slug}</span>
              </div>
              <div className="flex justify-between items-center py-1">
                <span className="text-muted-foreground">Isolation Mode:</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-medium">Tenant ID Table Partitioning</span>
              </div>
            </div>
          </div>

          {/* Tenant Database Live Data Stats */}
          {details?.stats && (
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                Live Data In Tenant Database
              </h4>
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-card border border-border rounded-xl p-3 text-center shadow-xs">
                  <Users className="w-4 h-4 text-primary mx-auto mb-1" />
                  <div className="text-lg font-bold text-foreground">{details.stats.userCount}</div>
                  <div className="text-[11px] text-muted-foreground">Total Users</div>
                </div>
                <div className="bg-card border border-border rounded-xl p-3 text-center shadow-xs">
                  <FolderKanban className="w-4 h-4 text-primary mx-auto mb-1" />
                  <div className="text-lg font-bold text-foreground">{details.stats.projectCount}</div>
                  <div className="text-[11px] text-muted-foreground">Total Projects</div>
                </div>
                <div className="bg-card border border-border rounded-xl p-3 text-center shadow-xs">
                  <Building className="w-4 h-4 text-primary mx-auto mb-1" />
                  <div className="text-lg font-bold text-foreground">{details.stats.departmentCount}</div>
                  <div className="text-[11px] text-muted-foreground">Departments</div>
                </div>
              </div>
            </div>
          )}

          {/* Administrative Metadata */}
          <div className="text-xs text-muted-foreground space-y-2 bg-muted/20 p-3.5 rounded-xl border border-border">
            <div className="flex items-center justify-between">
              <div>
                <p>
                  Primary Admin: <span className="text-foreground font-medium">{company.adminEmail}</span>
                </p>
                <p>
                  Plan: <span className="text-foreground font-semibold">{company.plan}</span> (Max users:{' '}
                  {company.maxUsers})
                </p>
                <p>
                  Provisioned At: <span className="text-foreground">{new Date(company.createdAt).toLocaleString()}</span>
                </p>
              </div>

              {onOpenTenantAdmins && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenTenantAdmins();
                  }}
                  className="px-3 py-1.5 bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer shrink-0"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  Change Password
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-border flex items-center justify-between">
          <a
            href={`/login?slug=${company.slug}&email=${encodeURIComponent(company.adminEmail)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-primary hover:underline font-semibold flex items-center gap-1"
          >
            Launch Company Login Portal &rarr;
          </a>
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold bg-muted hover:bg-muted/80 text-foreground rounded-xl transition cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
