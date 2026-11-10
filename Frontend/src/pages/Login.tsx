import { useState, type FormEvent } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/context/AuthContext';
import { isEmailValid } from '@/lib/validation';
import { Shield } from 'lucide-react';
import { toast } from 'sonner';

export function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [email, setEmail] = useState(searchParams.get('email') || '');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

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

      const loggedUser = await login(email.trim(), password);
      if (!loggedUser) {
        setError('Invalid email or password.');
        setPending(false);
        return;
      }

      toast.success(`Welcome back, ${loggedUser.name}! Signed in successfully.`);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-background px-4 py-8">
      <form
        onSubmit={submit}
        className="w-full max-w-[440px] rounded-3xl border border-border/80 bg-card p-6 sm:p-8 shadow-card space-y-6"
        noValidate
      >
        {/* Brand header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-sm font-bold text-primary-foreground shadow-xs">
              BP
            </span>
            <div>
              <p className="text-sm font-bold text-foreground">BuildPro</p>
              <p className="text-xs text-muted-foreground">Mobile & Fleet Construction App</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('/superadmin/login')}
            className="text-xs text-muted-foreground hover:text-primary flex items-center gap-1 cursor-pointer transition rounded-full px-2.5 py-1 hover:bg-muted"
            title="Super Admin Portal"
          >
            <Shield className="w-3.5 h-3.5 text-primary" />
            <span className="font-medium">Master</span>
          </button>
        </div>

        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">Sign in</h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Enter your credentials to access your company workspace.
          </p>
        </div>

        {/* Credentials Form */}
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

        {/* Quick Demo Credentials */}
        <div className="flex items-center gap-1.5 flex-wrap text-[11px] text-muted-foreground">
          <span>Quick fill:</span>
          <button
            type="button"
            onClick={() => {
              setEmail('mvs@online.com');
              setPassword('Admin@Secure123!');
            }}
            className="px-2.5 py-1 rounded-full bg-muted hover:bg-muted/80 text-foreground text-[10px] font-medium border border-border cursor-pointer transition"
          >
            Yashash (mvs@online.com)
          </button>
          <button
            type="button"
            onClick={() => {
              setEmail('tony@stark.com');
              setPassword('Admin@Secure123!');
            }}
            className="px-2.5 py-1 rounded-full bg-muted hover:bg-muted/80 text-foreground text-[10px] font-medium border border-border cursor-pointer transition"
          >
            Stark (tony@stark.com)
          </button>
        </div>

        {error && (
          <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-2xl text-xs text-destructive font-medium">
            {error}
          </div>
        )}

        <Button
          className="w-full h-12 rounded-full shadow-xs text-xs sm:text-sm font-semibold"
          type="submit"
          disabled={pending}
        >
          {pending ? 'Signing in...' : 'Sign in to Workspace'}
        </Button>

        {/* Footer Links */}
        <div className="pt-2 border-t border-border flex items-center justify-between text-xs text-muted-foreground">
          <span>Need a new company?</span>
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
