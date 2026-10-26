import { useState, useEffect, type FormEvent } from 'react';
import { Shield, UserPlus, Database, Trash2, Mail, Lock, User, Phone, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { tenantApi, type TenantUser, type CreateTenantUserPayload } from '@/services/tenantApi';
import { toast } from 'sonner';

export function CompanyAdmins() {
  const { user, tenantSlug, tenantToken, isTenantUser } = useAuth();
  const [users, setUsers] = useState<TenantUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form State
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('Admin@Secure123!');
  const [role, setRole] = useState<'COMPANY_ADMIN' | 'MANAGER' | 'MEMBER'>('COMPANY_ADMIN');
  const [phone, setPhone] = useState('');
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    loadUsers();
  }, [tenantSlug, tenantToken]);

  async function loadUsers() {
    if (!tenantSlug || !tenantToken) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await tenantApi.listUsers(tenantSlug, tenantToken);
      setUsers(res.items);
    } catch (err: any) {
      toast.error(err.message || 'Failed to load company users');
    } finally {
      setLoading(false);
    }
  }

  const handleCreateUser = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!email.trim() || !password.trim()) {
      setFormError('Email and password are required');
      return;
    }

    setCreating(true);
    try {
      const payload: CreateTenantUserPayload = {
        firstName: firstName.trim() || 'Team',
        lastName: lastName.trim() || 'Member',
        email: email.trim().toLowerCase(),
        password,
        role,
        phoneNumber: phone.trim() || undefined
      };

      await tenantApi.createUser(tenantSlug ?? undefined, tenantToken ?? undefined, payload);
      toast.success(
        `New ${role === 'COMPANY_ADMIN' ? 'Company Administrator' : 'User'} added to your company database!`
      );
      setIsModalOpen(false);
      // Reset form
      setFirstName('');
      setLastName('');
      setEmail('');
      setPassword('Admin@Secure123!');
      loadUsers();
    } catch (err: any) {
      setFormError(err.message || 'Failed to create user');
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteUser = async (targetUserId: string, targetEmail: string) => {
    if (user?.email === targetEmail) {
      toast.error('You cannot delete your own account');
      return;
    }
    if (!confirm(`Are you sure you want to remove '${targetEmail}' from this company database?`)) {
      return;
    }

    try {
      await tenantApi.deleteUser(tenantSlug ?? undefined, tenantToken ?? undefined, targetUserId);
      toast.success(`User '${targetEmail}' deleted from company database`);
      loadUsers();
    } catch (err: any) {
      toast.error(err.message || 'Failed to delete user');
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Company Administrators & Team
            </h1>
            <span className="text-xs bg-primary/10 border border-primary/20 text-primary font-mono px-2 py-0.5 rounded-full font-semibold">
              TENANT DATABASE
            </span>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Manage administrators and team members stored in your dedicated company database.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-semibold px-4 py-2 rounded-xl shadow-sm transition flex items-center gap-2 cursor-pointer w-fit"
        >
          <UserPlus className="w-4 h-4" />
          <span>Add Company Admin / User</span>
        </button>
      </div>

      {/* Database Isolation Clarification Banner */}
      <div className="p-4 bg-muted/60 border border-border rounded-2xl flex items-start gap-3.5">
        <div className="p-2 rounded-xl bg-primary/10 text-primary shrink-0 mt-0.5">
          <Database className="w-5 h-5" />
        </div>
        <div className="text-xs text-muted-foreground space-y-1">
          <p className="font-semibold text-foreground">
            Dedicated Database Isolation: <code className="text-primary font-mono">tenant_{tenantSlug ? tenantSlug.replace(/-/g, '_') : 'custom'}</code>
          </p>
          <p>
            In the <strong>Master Database</strong>, only the primary company owner was created during company provisioning.
            Every administrator and user you create here is stored <strong>strictly inside your own company's database</strong>.
            Other companies cannot view, access, or query these credentials.
          </p>
        </div>
      </div>

      {/* Users Table */}
      <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-muted/50 text-muted-foreground border-b border-border">
              <tr>
                <th className="py-3 px-4 font-semibold">User</th>
                <th className="py-3 px-4 font-semibold">Email</th>
                <th className="py-3 px-4 font-semibold">Role</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold">Created Date</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-muted-foreground">
                    <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2 text-primary" />
                    Loading users from company database...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-muted-foreground">
                    No users found in this company database. Click "+ Add Company Admin / User" to add one.
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u.id} className="hover:bg-muted/30 transition">
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-foreground">
                        {u.firstName} {u.lastName}
                      </div>
                      {u.phoneNumber && (
                        <div className="text-[11px] text-muted-foreground mt-0.5">{u.phoneNumber}</div>
                      )}
                    </td>

                    <td className="py-3.5 px-4 font-mono text-foreground font-medium">{u.email}</td>

                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold inline-flex items-center gap-1 ${
                          u.role === 'COMPANY_ADMIN'
                            ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20'
                            : u.role === 'MANAGER'
                            ? 'bg-blue-500/10 text-blue-600 border border-blue-500/20'
                            : 'bg-muted text-muted-foreground'
                        }`}
                      >
                        {u.role === 'COMPANY_ADMIN' && <Shield className="w-3 h-3" />}
                        {u.role === 'COMPANY_ADMIN'
                          ? 'Company Admin'
                          : u.role === 'MANAGER'
                          ? 'Manager'
                          : 'Member'}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-500/10 text-emerald-600">
                        {u.status}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-muted-foreground">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      {user?.email !== u.email && (
                        <button
                          onClick={() => handleDeleteUser(u.id, u.email)}
                          className="p-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg transition cursor-pointer"
                          title="Delete user from company database"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Add New Company Admin or Team Member */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-card border border-border rounded-2xl w-full max-w-md shadow-2xl p-6 text-foreground">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 bg-primary/10 rounded-xl text-primary">
                <UserPlus className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-foreground">Add Company Administrator</h3>
                <p className="text-xs text-muted-foreground">
                  Saved into dedicated database: <code className="text-primary font-mono">{tenantSlug}</code>
                </p>
              </div>
            </div>

            <form onSubmit={handleCreateUser} className="space-y-4">
              {formError && (
                <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-xl flex items-start gap-2 text-xs text-destructive">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-foreground mb-1">First Name</label>
                  <input
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="Alex"
                    className="w-full bg-background border border-input rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-foreground mb-1">Last Name</label>
                  <input
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Smith"
                    className="w-full bg-background border border-input rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-foreground mb-1">Work Email *</label>
                <div className="relative">
                  <Mail className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin2@company.com"
                    required
                    className="w-full bg-background border border-input rounded-xl pl-9 pr-3 py-2 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-foreground mb-1">Password *</label>
                <div className="relative">
                  <Lock className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 8 characters"
                    required
                    className="w-full bg-background border border-input rounded-xl pl-9 pr-3 py-2 text-xs font-mono text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-foreground mb-1">Role *</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as any)}
                  className="w-full bg-background border border-input rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer"
                >
                  <option value="COMPANY_ADMIN">Company Administrator (Full Access)</option>
                  <option value="MANAGER">Manager (Projects & Workflows)</option>
                  <option value="MEMBER">Team Member</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-foreground mb-1">Phone Number (Optional)</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (555) 000-0000"
                  className="w-full bg-background border border-input rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  disabled={creating}
                  className="px-4 py-2 text-xs text-muted-foreground hover:text-foreground rounded-xl hover:bg-muted transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="px-4 py-2 text-xs font-semibold bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl shadow-sm transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {creating && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Save to Company Database
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
