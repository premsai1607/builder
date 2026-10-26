import { useQuery } from '@tanstack/react-query';
import { useState, useEffect, type FormEvent } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/context/AuthContext';
import { isEmailValid } from '@/lib/validation';
import { tenantApi, type PublicCompany } from '@/services/tenantApi';
import { Building2, Database, Shield, Sparkles, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';

type Mode = 'sign-in' | 'reset';

export function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [mode, setMode] = useState<Mode>('sign-in');
  const [companySlug, setCompanySlug] = useState(searchParams.get('company') || searchParams.get('slug') || '');
  const [email, setEmail] = useState(searchParams.get('email') || '');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  // Available companies for quick selection
  const [companies, setCompanies] = useState<PublicCompany[]>([]);
  const [loadingCompanies, setLoadingCompanies] = useState(true);

  useEffect(() => {
    async function loadCompanies() {
      try {
        const list = await tenantApi.listPublicCompanies();
        setCompanies(list);
        // If query param matches or only 1 company exists, select it
        if (!companySlug && list.length > 0) {
          setCompanySlug(list[0].slug);
        }
      } catch (err) {
        console.warn('Could not fetch public companies:', err);
      } finally {
        setLoadingCompanies(false);
      }
    }
    loadCompanies();
  }, []);

  if (user) return <Navigate to="/dashboard" replace />;

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setPending(true);

    try {
      if (!email.trim() || !password) {
        setError('Please enter your email and password.');
        setPending(false);
        return;
      }

      // If company slug is provided, authenticate against that company's isolated database
      if (companySlug.trim()) {
        const loggedUser = await login(email, password, companySlug.trim());
        if (!loggedUser) {
          setError('Invalid email or password for this company database.');
          setPending(false);
          return;
        }
        toast.success(`Welcome to ${companySlug}! Authenticated into dedicated database.`);
        navigate('/dashboard');
        return;
      }

      // Fallback without slug
      const loggedUser = await login(email, password);
      if (!loggedUser) {
        setError('Invalid credentials.');
        setPending(false);
        return;
      }
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Login failed. Please check company slug and credentials.');
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-background px-4 py-10">
      <form
        onSubmit={submit}
        className="w-full max-w-[440px] rounded-2xl border border-border bg-card p-8 shadow-card space-y-5"
        noValidate
      >
        {/* Brand header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-sm font-semibold text-primary-foreground shadow-sm">
              BP
            </span>
            <div>
              <p className="text-sm font-semibold">BuildPro</p>
              <p className="text-xs text-muted-foreground">Multi-Tenant Construction Platform</p>
            </div>
          </div>

          {/* Quick link to Super Admin */}
          <button
            type="button"
            onClick={() => navigate('/superadmin/login')}
            className="text-xs text-muted-foreground hover:text-primary flex items-center gap-1 cursor-pointer transition"
            title="Super Admin Portal"
          >
            <Shield className="w-3.5 h-3.5 text-primary" />
            <span className="font-medium">Master Admin</span>
          </button>
        </div>

        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Sign in to Company</h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Access your company's dedicated database and workspace.
          </p>
        </div>

        {/* Company Slug Selector / Input */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-primary" />
              Company Workspace / Slug *
            </label>
            {companies.length > 0 && (
              <span className="text-[11px] text-muted-foreground">
                {companies.length} active {companies.length === 1 ? 'company' : 'companies'}
              </span>
            )}
          </div>

          {companies.length > 0 ? (
            <div className="space-y-1.5">
              <select
                value={companySlug}
                onChange={(e) => setCompanySlug(e.target.value)}
                className="w-full h-10 rounded-xl border border-input bg-background px-3 py-1 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-primary transition cursor-pointer"
              >
                <option value="">-- Select Company or Type Custom Slug --</option>
                {companies.map((c) => (
                  <option key={c.id} value={c.slug}>
                    {c.name} ({c.slug}) - {c.plan}
                  </option>
                ))}
              </select>

              <div className="flex items-center gap-1 text-[11px] text-muted-foreground font-mono">
                <Database className="w-3 h-3 text-primary" />
                <span>Dedicated DB:</span>
                <strong className="text-foreground">
                  tenant_{companySlug.replace(/-/g, '_') || '...'}
                </strong>
              </div>
            </div>
          ) : (
            <input
              type="text"
              value={companySlug}
              onChange={(e) => setCompanySlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
              placeholder="e.g. acme-corp"
              required
              className="w-full h-10 rounded-xl border border-input bg-background px-3 py-1 text-sm font-mono shadow-sm focus:outline-none focus:ring-1 focus:ring-primary transition"
            />
          )}
        </div>

        {/* Credentials */}
        <div className="space-y-4">
          <Input
            label="Work Email"
            name="email"
            type="email"
            autoComplete="username"
            required
            placeholder="admin@company.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            valid={isEmailValid(email)}
          />

          <Input
            label="Password"
            name="password"
            secret
            autoComplete="current-password"
            required
            placeholder="••••••••••••"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            valid={password.length >= 6}
          />
        </div>

        {error && (
          <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-xl text-xs text-destructive font-medium">
            {error}
          </div>
        )}

        <Button className="w-full h-10 rounded-xl shadow-sm text-sm font-semibold" type="submit" disabled={pending}>
          {pending ? 'Connecting to Company Database...' : 'Sign in to Company Workspace'}
        </Button>

        {/* Footer Links */}
        <div className="pt-2 border-t border-border flex items-center justify-between text-xs text-muted-foreground">
          <span>Need to provision a new company?</span>
          <button
            type="button"
            onClick={() => navigate('/superadmin/login')}
            className="text-primary font-semibold hover:underline cursor-pointer"
          >
            Super Admin &rarr;
          </button>
        </div>
      </form>
    </main>
  );
}
