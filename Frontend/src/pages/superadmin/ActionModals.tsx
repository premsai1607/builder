import { useState } from 'react';
import { AlertTriangle, Trash2, Loader2 } from 'lucide-react';
import { superAdminApi, type Company } from '@/services/superAdminApi';
import { toast } from 'sonner';

interface SuspendProps {
  company: Company | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function SuspendCompanyModal({ company, isOpen, onClose, onSuccess }: SuspendProps) {
  const [reason, setReason] = useState('Administrative compliance review');
  const [loading, setLoading] = useState(false);

  if (!isOpen || !company) return null;

  const handleSuspend = async () => {
    setLoading(true);
    try {
      await superAdminApi.suspendCompany(company.slug, reason);
      toast.success(`Company "${company.name}" has been suspended`);
      onSuccess();
      onClose();
    } catch (err: any) {
      toast.error(err.message || 'Failed to suspend company');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-card border border-border rounded-2xl w-full max-w-md shadow-xl p-6 text-foreground">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2.5 bg-amber-500/10 border border-amber-500/20 rounded-xl text-amber-500">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-foreground">Suspend Company</h3>
            <p className="text-xs text-muted-foreground">{company.name} ({company.slug})</p>
          </div>
        </div>

        <p className="text-xs text-muted-foreground mb-4 leading-relaxed">
          Suspending this company will immediately block all company users from logging in or making API requests. Connection pools will be evicted.
        </p>

        <div className="mb-5 space-y-1.5">
          <label className="block text-xs font-semibold text-foreground">Suspension Reason</label>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={3}
            className="w-full bg-background border border-input rounded-xl p-2.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-amber-500 transition"
            placeholder="Provide a reason for suspension..."
          />
        </div>

        <div className="flex justify-end gap-2.5">
          <button
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2 text-xs font-semibold text-muted-foreground hover:text-foreground rounded-xl hover:bg-muted transition cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handleSuspend}
            disabled={loading}
            className="px-4 py-2 text-xs font-semibold bg-amber-500 hover:bg-amber-600 text-white rounded-xl transition cursor-pointer flex items-center gap-1.5 shadow-sm"
          >
            {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Confirm Suspension
          </button>
        </div>
      </div>
    </div>
  );
}

interface DeleteProps {
  company: Company | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function DeleteCompanyModal({ company, isOpen, onClose, onSuccess }: DeleteProps) {
  const [dropDatabase, setDropDatabase] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!isOpen || !company) return null;

  const handleDelete = async () => {
    setLoading(true);
    try {
      await superAdminApi.deleteCompany(company.slug, dropDatabase);
      toast.success(
        `Company "${company.name}" deleted${dropDatabase ? ' and physical database dropped' : ''}`
      );
      onSuccess();
      onClose();
    } catch (err: any) {
      toast.error(err.message || 'Failed to delete company');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-card border border-border rounded-2xl w-full max-w-md shadow-xl p-6 text-foreground">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2.5 bg-destructive/10 border border-destructive/20 rounded-xl text-destructive">
            <Trash2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-foreground">Delete Company</h3>
            <p className="text-xs text-muted-foreground">{company.name} ({company.slug})</p>
          </div>
        </div>

        <p className="text-xs text-muted-foreground mb-4 leading-relaxed">
          Are you sure you want to delete this company from the Master Database? This action cannot be undone.
        </p>

        {/* Drop database checkbox */}
        <label className="p-3 bg-destructive/10 border border-destructive/20 rounded-xl flex items-start gap-3 cursor-pointer mb-5">
          <input
            type="checkbox"
            checked={dropDatabase}
            onChange={(e) => setDropDatabase(e.target.checked)}
            className="mt-0.5 accent-destructive"
          />
          <div className="text-xs">
            <span className="font-semibold text-destructive block">Drop Dedicated PostgreSQL Database</span>
            <span className="text-muted-foreground block mt-0.5">
              Permanently execute <code className="text-destructive font-mono font-semibold">DROP DATABASE "{company.dbName}"</code> on PostgreSQL. If unchecked, the physical database will be preserved.
            </span>
          </div>
        </label>

        <div className="flex justify-end gap-2.5">
          <button
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2 text-xs font-semibold text-muted-foreground hover:text-foreground rounded-xl hover:bg-muted transition cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handleDelete}
            disabled={loading}
            className="px-4 py-2 text-xs font-semibold bg-destructive hover:bg-destructive/90 text-destructive-foreground rounded-xl transition cursor-pointer flex items-center gap-1.5 shadow-sm"
          >
            {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Confirm Deletion
          </button>
        </div>
      </div>
    </div>
  );
}
