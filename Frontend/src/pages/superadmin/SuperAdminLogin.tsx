import { useState, type FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Lock, Mail, ArrowRight, Sparkles, AlertCircle, Building2 } from 'lucide-react';
import { useSuperAdmin } from '@/context/SuperAdminContext';
import { toast } from 'sonner';

export function SuperAdminLogin() {
  const { admin, login } = useSuperAdmin();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (admin) {
    return <Navigate to="/superadmin" replace />;
  }

  const handleFillDemo = () => {
    setEmail('superadmin@platform.com');
    setPassword('SuperAdmin@Secure123!');
    setError(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please provide both email and password.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await login(email, password);
      toast.success('Authenticated as Super Administrator');
      navigate('/superadmin');
    } catch (err: any) {
      setError(err.message || 'Login failed. Please check master credentials.');
      toast.error('Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="grid min-h-screen place-items-center bg-background px-4 py-10">
      <form
        onSubmit={handleSubmit}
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
              <p className="text-sm font-semibold text-foreground">BuildPro</p>
              <p className="text-xs text-muted-foreground">Master Console & Multi-Tenant Fleet</p>
            </div>
          </div>

          <span className="text-[11px] bg-primary/10 border border-primary/20 text-primary font-mono px-2 py-0.5 rounded-full font-semibold">
            SUPER ADMIN
          </span>
        </div>

        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Master Console Login</h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Sign in to manage PostgreSQL databases, companies, and fleet security.
          </p>
        </div>

        {/* Demo Credentials Quick Pill */}
        <div className="p-3 bg-muted/60 border border-border rounded-xl flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Sparkles className="w-3.5 h-3.5 text-primary" />
            <span>Default Super Admin</span>
          </div>
          <button
            type="button"
            onClick={handleFillDemo}
            className="text-xs bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 px-2.5 py-1 rounded-lg font-medium transition cursor-pointer"
          >
            Autofill
          </button>
        </div>

        {error && (
          <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-xl flex items-start gap-2.5 text-xs text-destructive">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-primary" />
              Master Admin Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="superadmin@platform.com"
              required
              className="w-full h-10 rounded-xl border border-input bg-background px-3 py-1 text-sm shadow-sm placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary transition"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-primary" />
              Master Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              required
              className="w-full h-10 rounded-xl border border-input bg-background px-3 py-1 text-sm shadow-sm placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary transition"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full h-10 bg-primary hover:bg-primary/90 text-primary-foreground text-sm font-semibold rounded-xl shadow-sm transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
        >
          {loading ? (
            <span>Authenticating...</span>
          ) : (
            <>
              <span>Sign In to Super Admin</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>

        <div className="pt-2 border-t border-border flex items-center justify-between text-xs text-muted-foreground">
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="hover:text-primary transition flex items-center gap-1.5 cursor-pointer"
          >
            <Building2 className="w-3.5 h-3.5 text-primary" />
            <span>Go to Company Tenant Login</span>
          </button>
          <span className="font-mono text-[11px]">Port 5433 / Master</span>
        </div>
      </form>
    </main>
  );
}
