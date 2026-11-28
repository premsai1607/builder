import { useState, type FormEvent } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/context/AuthContext';
import { isEmailValid } from '@/lib/validation';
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
        className="w-full max-w-[400px] rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-card space-y-6"
        noValidate
      >
        {/* Brand header */}
        <div className="flex flex-col items-center text-center space-y-2">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-base font-bold text-primary-foreground shadow-xs">
            BP
          </span>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">Sign in</h1>
            <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
              Enter your credentials to continue
            </p>
          </div>
        </div>

        {/* Credentials Form */}
        <div className="space-y-4">
          <Input
            label="Email"
            name="email"
            type="email"
            autoComplete="username"
            required
            placeholder="name@company.com"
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
            placeholder="••••••••"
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

        <Button
          className="w-full h-11 rounded-xl shadow-xs text-sm font-semibold"
          type="submit"
          disabled={pending}
        >
          {pending ? 'Signing in...' : 'Sign in'}
        </Button>
      </form>
    </main>
  );
}
