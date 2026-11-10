import { useState, useEffect, type FormEvent } from 'react';
import {
  AlertTriangle,
  Trash2,
  Loader2,
  Edit,
  UserPlus,
  Shield,
  X,
  User,
  Mail,
  Lock,
  Building,
  KeyRound,
  Eye,
  EyeOff,
  Sparkles,
  CheckCircle2,
  RefreshCw
} from 'lucide-react';
import {
  superAdminApi,
  type Company,
  type SuperAdminAccount,
  type CreateAdminPayload,
  type UpdateAdminPayload,
  type UpdateCompanyPayload,
  type TenantAdminUser
} from '@/services/superAdminApi';
import { toast } from 'sonner';

// ============================================================================
// COMPANY ACTION MODALS
// ============================================================================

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
          Suspending this company will immediately block all company users from logging in or making API requests.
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
  const [loading, setLoading] = useState(false);

  if (!isOpen || !company) return null;

  const handleDelete = async () => {
    setLoading(true);
    try {
      await superAdminApi.deleteCompany(company.slug, false);
      toast.success(`Company "${company.name}" and all tenant data deleted`);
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
          Are you sure you want to delete this company? All tenant data associated with this company will be permanently removed. This action cannot be undone.
        </p>

        {/* Cascade delete notice */}
        <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-xl flex items-start gap-3 mb-5">
          <div className="text-xs">
            <span className="font-semibold text-destructive block">Cascading Multi-Tenant Deletion</span>
            <span className="text-muted-foreground block mt-0.5">
              All tenant administrators, employees, projects, items, and audit logs tagged with this company's tenant ID will be removed.
            </span>
          </div>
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

interface EditCompanyProps {
  company: Company | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function EditCompanyModal({ company, isOpen, onClose, onSuccess }: EditCompanyProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [plan, setPlan] = useState<'STARTER' | 'PROFESSIONAL' | 'ENTERPRISE'>('STARTER');
  const [maxUsers, setMaxUsers] = useState(50);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (company) {
      setName(company.name || '');
      setDescription(company.description || '');
      setAdminEmail(company.adminEmail || '');
      setPlan(company.plan || 'STARTER');
      setMaxUsers(company.maxUsers || 50);
    }
  }, [company]);

  if (!isOpen || !company) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Company name is required');
      return;
    }

    setLoading(true);
    try {
      const payload: UpdateCompanyPayload = {
        name: name.trim(),
        description: description.trim() || undefined,
        adminEmail: adminEmail.trim().toLowerCase() || undefined,
        plan,
        maxUsers: Number(maxUsers)
      };

      await superAdminApi.updateCompany(company.id, payload);
      toast.success(`Company "${name}" updated successfully`);
      onSuccess();
      onClose();
    } catch (err: any) {
      toast.error(err.message || 'Failed to update company');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-card border border-border rounded-2xl w-full max-w-lg shadow-xl p-6 text-foreground">
        <div className="flex items-center justify-between pb-4 border-b border-border mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-primary/10 border border-primary/20 rounded-xl text-primary">
              <Building className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-foreground">Edit Company</h3>
              <p className="text-xs text-muted-foreground">{company.name} ({company.slug})</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-muted-foreground hover:text-foreground rounded-lg hover:bg-muted transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold mb-1">Company Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-background border border-input rounded-xl px-3 py-2 text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              required
            />
          </div>

          <div>
            <label className="block font-semibold mb-1">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              className="w-full bg-background border border-input rounded-xl px-3 py-2 text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          <div>
            <label className="block font-semibold mb-1">Primary Admin Email</label>
            <input
              type="email"
              value={adminEmail}
              onChange={(e) => setAdminEmail(e.target.value)}
              className="w-full bg-background border border-input rounded-xl px-3 py-2 text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold mb-1">Subscription Plan</label>
              <select
                value={plan}
                onChange={(e) => setPlan(e.target.value as any)}
                className="w-full bg-background border border-input rounded-xl px-3 py-2 text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="STARTER">Starter</option>
                <option value="PROFESSIONAL">Professional</option>
                <option value="ENTERPRISE">Enterprise</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold mb-1">Max Users / Capacity</label>
              <input
                type="number"
                min={1}
                max={5000}
                value={maxUsers}
                onChange={(e) => setMaxUsers(Number(e.target.value))}
                className="w-full bg-background border border-input rounded-xl px-3 py-2 text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-4 border-t border-border mt-5">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 text-xs font-semibold text-muted-foreground hover:text-foreground rounded-xl hover:bg-muted transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 text-xs font-semibold bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl transition cursor-pointer flex items-center gap-1.5 shadow-sm"
            >
              {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ============================================================================
// SUPER ADMIN USER CRUD MODALS
// ============================================================================

interface CreateAdminProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function CreateAdminModal({ isOpen, onClose, onSuccess }: CreateAdminProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'SUPER_ADMIN' | 'OPERATOR' | 'AUDITOR'>('SUPER_ADMIN');
  const [isActive, setIsActive] = useState(true);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return toast.error('Name is required');
    if (!email.trim()) return toast.error('Email is required');
    if (!password.trim() || password.length < 8) {
      return toast.error('Password must be at least 8 characters');
    }

    setLoading(true);
    try {
      const payload: CreateAdminPayload = {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        role,
        isActive
      };
      await superAdminApi.createAdmin(payload);
      toast.success(`Super Admin "${name}" created successfully`);
      setName('');
      setEmail('');
      setPassword('');
      setRole('SUPER_ADMIN');
      setIsActive(true);
      onSuccess();
      onClose();
    } catch (err: any) {
      toast.error(err.message || 'Failed to create Super Admin');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-card border border-border rounded-2xl w-full max-w-md shadow-xl p-6 text-foreground">
        <div className="flex items-center justify-between pb-4 border-b border-border mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-primary/10 border border-primary/20 rounded-xl text-primary">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-foreground">Add New Super Admin</h3>
              <p className="text-xs text-muted-foreground">Create platform administrator account</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-muted-foreground hover:text-foreground rounded-lg hover:bg-muted transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          <div>
            <label className="block font-semibold mb-1 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-primary" /> Full Name
            </label>
            <input
              type="text"
              placeholder="e.g. John Doe"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-background border border-input rounded-xl px-3 py-2 text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              required
            />
          </div>

          <div>
            <label className="block font-semibold mb-1 flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-primary" /> Email Address
            </label>
            <input
              type="email"
              placeholder="admin@platform.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-background border border-input rounded-xl px-3 py-2 text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              required
            />
          </div>

          <div>
            <label className="block font-semibold mb-1 flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-primary" /> Password (min. 8 characters)
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-background border border-input rounded-xl px-3 py-2 text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold mb-1 flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-primary" /> Role
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as any)}
                className="w-full bg-background border border-input rounded-xl px-3 py-2 text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="SUPER_ADMIN">Super Admin (Full Access)</option>
                <option value="OPERATOR">Operator (Manage Companies)</option>
                <option value="AUDITOR">Auditor (Read-Only)</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold mb-1">Account Status</label>
              <select
                value={isActive ? 'active' : 'inactive'}
                onChange={(e) => setIsActive(e.target.value === 'active')}
                className="w-full bg-background border border-input rounded-xl px-3 py-2 text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-4 border-t border-border mt-5">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 text-xs font-semibold text-muted-foreground hover:text-foreground rounded-xl hover:bg-muted transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 text-xs font-semibold bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl transition cursor-pointer flex items-center gap-1.5 shadow-sm"
            >
              {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Create Admin
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface EditAdminProps {
  admin: SuperAdminAccount | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function EditAdminModal({ admin, isOpen, onClose, onSuccess }: EditAdminProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'SUPER_ADMIN' | 'OPERATOR' | 'AUDITOR'>('SUPER_ADMIN');
  const [isActive, setIsActive] = useState(true);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (admin) {
      setName(admin.name || '');
      setEmail(admin.email || '');
      setPassword('');
      setRole(admin.role || 'SUPER_ADMIN');
      setIsActive(admin.isActive);
    }
  }, [admin]);

  if (!isOpen || !admin) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return toast.error('Name is required');
    if (!email.trim()) return toast.error('Email is required');
    if (password && password.length < 8) {
      return toast.error('Password must be at least 8 characters');
    }

    setLoading(true);
    try {
      const payload: UpdateAdminPayload = {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        role,
        isActive,
        ...(password.trim() ? { password: password.trim() } : {})
      };
      await superAdminApi.updateAdmin(admin.id, payload);
      toast.success(`Super Admin "${name}" updated successfully`);
      onSuccess();
      onClose();
    } catch (err: any) {
      toast.error(err.message || 'Failed to update Super Admin');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-card border border-border rounded-2xl w-full max-w-md shadow-xl p-6 text-foreground">
        <div className="flex items-center justify-between pb-4 border-b border-border mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-primary/10 border border-primary/20 rounded-xl text-primary">
              <Edit className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-foreground">Edit Super Admin</h3>
              <p className="text-xs text-muted-foreground">{admin.email}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-muted-foreground hover:text-foreground rounded-lg hover:bg-muted transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          <div>
            <label className="block font-semibold mb-1 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-primary" /> Full Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-background border border-input rounded-xl px-3 py-2 text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              required
            />
          </div>

          <div>
            <label className="block font-semibold mb-1 flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-primary" /> Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-background border border-input rounded-xl px-3 py-2 text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              required
            />
          </div>

          <div>
            <label className="block font-semibold mb-1 flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-primary" /> Reset Password (leave blank to keep current)
            </label>
            <input
              type="password"
              placeholder="Leave blank to keep unchanged"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-background border border-input rounded-xl px-3 py-2 text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold mb-1 flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-primary" /> Role
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as any)}
                className="w-full bg-background border border-input rounded-xl px-3 py-2 text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="SUPER_ADMIN">Super Admin</option>
                <option value="OPERATOR">Operator</option>
                <option value="AUDITOR">Auditor</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold mb-1">Status</label>
              <select
                value={isActive ? 'active' : 'inactive'}
                onChange={(e) => setIsActive(e.target.value === 'active')}
                className="w-full bg-background border border-input rounded-xl px-3 py-2 text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-4 border-t border-border mt-5">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 text-xs font-semibold text-muted-foreground hover:text-foreground rounded-xl hover:bg-muted transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 text-xs font-semibold bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl transition cursor-pointer flex items-center gap-1.5 shadow-sm"
            >
              {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface DeleteAdminProps {
  admin: SuperAdminAccount | null;
  currentAdminId?: string;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function DeleteAdminModal({ admin, currentAdminId, isOpen, onClose, onSuccess }: DeleteAdminProps) {
  const [loading, setLoading] = useState(false);

  if (!isOpen || !admin) return null;

  const isSelf = admin.id === currentAdminId;

  const handleDelete = async () => {
    if (isSelf) {
      toast.error('You cannot delete your own active administrator account');
      return;
    }

    setLoading(true);
    try {
      await superAdminApi.deleteAdmin(admin.id);
      toast.success(`Super Admin "${admin.name}" deleted successfully`);
      onSuccess();
      onClose();
    } catch (err: any) {
      toast.error(err.message || 'Failed to delete Super Admin');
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
            <h3 className="text-base font-semibold text-foreground">Delete Super Admin</h3>
            <p className="text-xs text-muted-foreground">{admin.name} ({admin.email})</p>
          </div>
        </div>

        {isSelf ? (
          <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-xs text-amber-500 mb-5">
            Self-deletion is prohibited. You cannot delete the account you are currently logged in with.
          </div>
        ) : (
          <p className="text-xs text-muted-foreground mb-5 leading-relaxed">
            Are you sure you want to permanently delete this administrator account? They will immediately lose all access to the Super Admin portal.
          </p>
        )}

        <div className="flex justify-end gap-2.5">
          <button
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2 text-xs font-semibold text-muted-foreground hover:text-foreground rounded-xl hover:bg-muted transition cursor-pointer"
          >
            Cancel
          </button>
          {!isSelf && (
            <button
              onClick={handleDelete}
              disabled={loading}
              className="px-4 py-2 text-xs font-semibold bg-destructive hover:bg-destructive/90 text-destructive-foreground rounded-xl transition cursor-pointer flex items-center gap-1.5 shadow-sm"
            >
              {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Confirm Deletion
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// TENANT ADMINS PASSWORD MANAGEMENT MODAL
// ============================================================================

interface TenantAdminsModalProps {
  company: Company | null;
  isOpen: boolean;
  onClose: () => void;
}

export function ManageTenantAdminsModal({ company, isOpen, onClose }: TenantAdminsModalProps) {
  const [admins, setAdmins] = useState<TenantAdminUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedAdmin, setSelectedAdmin] = useState<TenantAdminUser | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    if (company && isOpen) {
      loadAdmins();
      setSelectedAdmin(null);
      setNewPassword('');
      setSuccessMessage(null);
    }
  }, [company, isOpen]);

  const loadAdmins = async () => {
    if (!company) return;
    setLoading(true);
    try {
      const res = await superAdminApi.listTenantAdmins(company.slug);
      const items = res.data?.admins || [];
      setAdmins(items);
      // Auto-select primary admin if available
      const primary = items.find((a) => a.email.toLowerCase() === company.adminEmail.toLowerCase()) || items[0] || null;
      if (primary) {
        setSelectedAdmin(primary);
      }
    } catch (err: any) {
      toast.error(err.message || 'Failed to load company administrators');
    } finally {
      setLoading(false);
    }
  };

  const generateRandomPassword = () => {
    const chars = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789!@#$%&*';
    let pass = 'Admin!';
    for (let i = 0; i < 8; i++) {
      pass += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setNewPassword(pass);
    setShowPassword(true);
  };

  const handleResetPassword = async (e: FormEvent) => {
    e.preventDefault();
    if (!company) return;

    if (!newPassword || newPassword.length < 8) {
      toast.error('Password must be at least 8 characters long');
      return;
    }

    setUpdating(true);
    setSuccessMessage(null);
    try {
      const targetUserId = selectedAdmin ? selectedAdmin.id : undefined;
      const res = await superAdminApi.resetTenantAdminPassword(company.slug, newPassword, targetUserId);
      const userEmail = res.data?.user?.email || selectedAdmin?.email || company.adminEmail;
      setSuccessMessage(`Password successfully updated for ${userEmail}`);
      toast.success(`Password successfully changed for ${userEmail}`);
      loadAdmins();
    } catch (err: any) {
      toast.error(err.message || 'Failed to update tenant admin password');
    } finally {
      setUpdating(false);
    }
  };

  if (!isOpen || !company) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-card border border-border rounded-2xl w-full max-w-2xl shadow-xl flex flex-col max-h-[90vh] overflow-hidden text-foreground">
        {/* Header */}
        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-primary/10 border border-primary/20 rounded-xl text-primary">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-foreground">Tenant Administrators & Passwords</h3>
              <p className="text-xs text-muted-foreground font-mono">
                {company.name} &bull; <span className="text-primary font-semibold">{company.slug}</span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-muted-foreground hover:text-foreground rounded-lg hover:bg-muted transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Top Info Banner */}
          <div className="p-3 bg-muted/40 border border-border rounded-xl text-xs flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="text-muted-foreground">Primary Registered Admin: </span>
              <strong className="text-foreground font-mono">{company.adminEmail}</strong>
            </div>
            <button
              onClick={loadAdmins}
              disabled={loading}
              className="flex items-center gap-1.5 text-[11px] text-primary hover:underline font-semibold cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>

          {/* Administrators List */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 flex items-center justify-between">
              <span>Tenant Users In Database ({admins.length})</span>
              <span className="text-[10px] lowercase text-muted-foreground font-normal">
                Click a user to reset their password
              </span>
            </h4>

            {loading ? (
              <div className="p-6 text-center text-xs text-muted-foreground flex items-center justify-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-primary" />
                <span>Loading tenant administrators...</span>
              </div>
            ) : admins.length === 0 ? (
              <div className="p-4 bg-muted/20 border border-border rounded-xl text-xs text-center text-muted-foreground space-y-2">
                <p>No tenant user account explicitly created yet in the database.</p>
                <p className="text-[11px]">
                  You can set a password below to immediately provision and activate the primary admin account (
                  <strong className="text-foreground">{company.adminEmail}</strong>).
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {admins.map((adm) => {
                  const isPrimary = adm.email.toLowerCase() === company.adminEmail.toLowerCase();
                  const isSelected = selectedAdmin?.id === adm.id;
                  return (
                    <div
                      key={adm.id}
                      onClick={() => {
                        setSelectedAdmin(adm);
                        setSuccessMessage(null);
                      }}
                      className={`p-3 rounded-xl border text-left cursor-pointer transition flex flex-col justify-between ${
                        isSelected
                          ? 'border-primary bg-primary/5 ring-1 ring-primary'
                          : 'border-border bg-card hover:bg-muted/30'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2 mb-1.5">
                        <div className="flex items-center gap-2 min-w-0">
                          <div className="w-7 h-7 rounded-lg bg-primary/10 text-primary flex items-center justify-center text-xs font-bold uppercase shrink-0">
                            {adm.firstName?.[0] || 'A'}
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-foreground truncate">
                              {adm.firstName} {adm.lastName}
                            </div>
                            <div className="text-[11px] font-mono text-muted-foreground truncate">
                              {adm.email}
                            </div>
                          </div>
                        </div>
                        {isSelected && (
                          <span className="shrink-0 text-primary">
                            <CheckCircle2 className="w-4 h-4" />
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                        {isPrimary && (
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-semibold bg-primary/15 text-primary border border-primary/20">
                            PRIMARY
                          </span>
                        )}
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-semibold bg-muted border border-border text-foreground">
                          {adm.role}
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[9px] font-semibold ${
                            adm.status === 'ACTIVE'
                              ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                              : 'bg-muted text-muted-foreground'
                          }`}
                        >
                          {adm.status}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Reset Password Form */}
          <form onSubmit={handleResetPassword} className="p-4 bg-muted/30 border border-border rounded-xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-primary" />
                <h4 className="text-xs font-semibold text-foreground">
                  {selectedAdmin ? (
                    <>
                      Change Password for:{' '}
                      <span className="text-primary font-mono">{selectedAdmin.email}</span>
                    </>
                  ) : (
                    <>
                      Change Password for Primary Admin:{' '}
                      <span className="text-primary font-mono">{company.adminEmail}</span>
                    </>
                  )}
                </h4>
              </div>

              <button
                type="button"
                onClick={generateRandomPassword}
                className="flex items-center gap-1 text-[11px] text-primary hover:underline font-semibold cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Generate Password
              </button>
            </div>

            {successMessage && (
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{successMessage}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-foreground">New Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new administrator password (min 8 characters)"
                  className="w-full bg-background border border-input rounded-xl px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary pr-10 font-mono transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer p-1"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-[10px] text-muted-foreground">
                Minimum 8 characters. Tenant admin can immediately log in with this new password.
              </p>
            </div>

            {/* Quick Presets */}
            <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
              <span>Quick Presets:</span>
              <button
                type="button"
                onClick={() => {
                  setNewPassword('Admin@Secure123!');
                  setShowPassword(true);
                }}
                className="px-2 py-0.5 rounded bg-muted hover:bg-muted/80 text-foreground font-mono text-[10px] border border-border cursor-pointer"
              >
                Admin@Secure123!
              </button>
              <button
                type="button"
                onClick={() => {
                  setNewPassword('Builder@Admin2026!');
                  setShowPassword(true);
                }}
                className="px-2 py-0.5 rounded bg-muted hover:bg-muted/80 text-foreground font-mono text-[10px] border border-border cursor-pointer"
              >
                Builder@Admin2026!
              </button>
            </div>

            <div className="pt-2 flex justify-between items-center border-t border-border">
              <a
                href={`/login?slug=${company.slug}&email=${encodeURIComponent(
                  selectedAdmin?.email || company.adminEmail
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-primary hover:underline font-semibold flex items-center gap-1"
              >
                Test In Tenant Login &rarr;
              </a>

              <button
                type="submit"
                disabled={updating || !newPassword || newPassword.length < 8}
                className="px-4 py-2 bg-primary hover:bg-primary/90 disabled:opacity-50 text-primary-foreground text-xs font-semibold rounded-xl flex items-center gap-1.5 shadow-sm transition cursor-pointer"
              >
                {updating ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Updating Password...
                  </>
                ) : (
                  <>
                    <KeyRound className="w-3.5 h-3.5" />
                    Set New Password
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-border flex justify-end">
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

