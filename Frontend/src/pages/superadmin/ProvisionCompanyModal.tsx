import { useState, type FormEvent } from 'react';
import { X, Database, Building2, User, Key, CheckCircle2, Loader2, Sparkles, AlertCircle } from 'lucide-react';
import { superAdminApi, type CreateCompanyPayload } from '@/services/superAdminApi';
import { toast } from 'sonner';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function ProvisionCompanyModal({ isOpen, onClose, onSuccess }: Props) {
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [plan, setPlan] = useState<'STARTER' | 'PROFESSIONAL' | 'ENTERPRISE'>('PROFESSIONAL');
  const [maxUsers, setMaxUsers] = useState(50);

  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('CompanyAdmin@123!');
  const [adminFirstName, setAdminFirstName] = useState('');
  const [adminLastName, setAdminLastName] = useState('');

  const [isProvisioning, setIsProvisioning] = useState(false);
  const [provisionStep, setProvisionStep] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  // Auto-generate slug as name is typed
  const handleNameChange = (val: string) => {
    setName(val);
    const generatedSlug = val
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    setSlug(generatedSlug);

    if (!adminEmail && generatedSlug) {
      setAdminEmail(`admin@${generatedSlug}.com`);
    }
  };

  const handleGeneratePassword = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%^&*';
    let pass = '';
    for (let i = 0; i < 14; i++) {
      pass += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setAdminPassword(pass);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) return setError('Company name is required');
    if (!slug.trim()) return setError('Company slug is required');
    if (!adminEmail.trim()) return setError('Administrator email is required');
    if (!adminPassword.trim() || adminPassword.length < 8) {
      return setError('Password must be at least 8 characters');
    }

    setIsProvisioning(true);
    setProvisionStep('1. Contacting Master Database & checking slug availability...');

    try {
      const payload: CreateCompanyPayload = {
        name: name.trim(),
        slug: slug.trim().toLowerCase(),
        description: description.trim() || undefined,
        plan,
        maxUsers: Number(maxUsers),
        adminEmail: adminEmail.trim().toLowerCase(),
        adminPassword,
        adminFirstName: adminFirstName.trim() || 'Company',
        adminLastName: adminLastName.trim() || 'Admin'
      };

      setProvisionStep('2. Provisioning dedicated PostgreSQL database & executing DDL schema...');
      const res = await superAdminApi.createCompany(payload);

      setProvisionStep('3. Seeding Administrator & activating company...');
      toast.success(`Company "${res.data.company.name}" and database provisioned!`);
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Provisioning failed');
      toast.error('Company provisioning failed');
    } finally {
      setIsProvisioning(false);
      setProvisionStep('');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl text-slate-100 flex flex-col">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between sticky top-0 bg-slate-900/90 backdrop-blur-md z-10">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-white">Provision New Company</h2>
              <p className="text-xs text-slate-400">
                Automated PostgreSQL Database & Schema Generation
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={isProvisioning}
            className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6 flex-1">
          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl flex items-start gap-2.5 text-xs text-red-400">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Section 1: Company Details */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-3 flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5" />
              1. Company Profile
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Company Name *</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder="e.g. Acme Corporation"
                  required
                  disabled={isProvisioning}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Unique Slug *</label>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                  placeholder="e.g. acme-corp"
                  required
                  disabled={isProvisioning}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm font-mono text-emerald-300 placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition"
                />
                <span className="text-[11px] text-slate-500 mt-1 block">
                  Database name will be: <code className="text-slate-400">tenant_{slug.replace(/-/g, '_') || '...'}</code>
                </span>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-300 mb-1">Description (Optional)</label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Brief description or industry"
                  disabled={isProvisioning}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Subscription Tier */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-3 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              2. Subscription & Capacity
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {(['STARTER', 'PROFESSIONAL', 'ENTERPRISE'] as const).map((tier) => (
                <button
                  type="button"
                  key={tier}
                  onClick={() => {
                    setPlan(tier);
                    if (tier === 'STARTER') setMaxUsers(25);
                    if (tier === 'PROFESSIONAL') setMaxUsers(100);
                    if (tier === 'ENTERPRISE') setMaxUsers(500);
                  }}
                  className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                    plan === tier
                      ? 'border-emerald-500 bg-emerald-500/10 text-white'
                      : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <div className="text-xs font-bold text-white mb-0.5">{tier}</div>
                  <div className="text-[11px] text-slate-400">
                    {tier === 'STARTER' && 'Up to 25 users'}
                    {tier === 'PROFESSIONAL' && 'Up to 100 users'}
                    {tier === 'ENTERPRISE' && 'Unlimited scale (500+)'}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Section 3: Initial Tenant Admin */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-3 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5" />
              3. Initial Company Administrator
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">First Name</label>
                <input
                  type="text"
                  value={adminFirstName}
                  onChange={(e) => setAdminFirstName(e.target.value)}
                  placeholder="John"
                  disabled={isProvisioning}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Last Name</label>
                <input
                  type="text"
                  value={adminLastName}
                  onChange={(e) => setAdminLastName(e.target.value)}
                  placeholder="Doe"
                  disabled={isProvisioning}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Administrator Email *</label>
                <input
                  type="email"
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  placeholder="admin@company.com"
                  required
                  disabled={isProvisioning}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-medium text-slate-300">Initial Password *</label>
                  <button
                    type="button"
                    onClick={handleGeneratePassword}
                    className="text-[11px] text-emerald-400 hover:underline flex items-center gap-1"
                  >
                    <Key className="w-3 h-3" />
                    Generate
                  </button>
                </div>
                <input
                  type="text"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  required
                  disabled={isProvisioning}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm font-mono text-emerald-300 placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition"
                />
              </div>
            </div>
          </div>

          {/* Provisioning Progress Stepper Banner */}
          {isProvisioning && (
            <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex items-center gap-3">
              <Loader2 className="w-5 h-5 text-emerald-400 animate-spin shrink-0" />
              <div className="text-xs text-emerald-300">
                <p className="font-semibold">Auto-Provisioning PostgreSQL Database</p>
                <p className="text-slate-400 mt-0.5">{provisionStep}</p>
              </div>
            </div>
          )}

          {/* Footer Actions */}
          <div className="pt-4 border-t border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isProvisioning}
              className="px-4 py-2 text-sm text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isProvisioning}
              className="px-5 py-2 text-sm font-semibold bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-xl shadow-lg shadow-emerald-500/20 transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isProvisioning ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Provisioning Database...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Create & Provision Database</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
