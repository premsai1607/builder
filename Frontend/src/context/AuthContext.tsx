import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import usersJson from '@/data/users.json';
import type { UserAccount, RoleName } from '@/types';
import { tenantApi } from '@/services/tenantApi';

const users: UserAccount[] = (usersJson as UserAccount[]).map((account) => ({ ...account }));
const SESSION_KEY = 'buildpro.session';
const TENANT_TOKEN_KEY = 'tenant.token';
const TENANT_SLUG_KEY = 'tenant.slug';
const TENANT_USER_KEY = 'tenant.user_meta';

export type AuthValue = {
  user: UserAccount | null;
  tenantSlug: string | null;
  tenantToken: string | null;
  isTenantUser: boolean;
  ready: boolean;
  login: (email: string, password: string, companySlug?: string) => Promise<UserAccount | null>;
  resetPassword: (email: string, password: string) => boolean;
  logout: () => void;
};

const AuthContext = createContext<AuthValue | null>(null);

function readSession(): {
  user: UserAccount | null;
  slug: string | null;
  token: string | null;
} {
  const token = localStorage.getItem(TENANT_TOKEN_KEY);
  const slug = localStorage.getItem(TENANT_SLUG_KEY);
  const userMeta = localStorage.getItem(TENANT_USER_KEY);

  if (token && slug && userMeta) {
    try {
      const parsed = JSON.parse(userMeta);
      return { user: parsed, slug, token };
    } catch {
      // ignore
    }
  }

  const id = sessionStorage.getItem(SESSION_KEY);
  const mockUser = users.find((account) => account.id === id) ?? null;
  return { user: mockUser, slug: null, token: null };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const initialSession = readSession();
  const [user, setUser] = useState<UserAccount | null>(initialSession.user);
  const [tenantSlug, setTenantSlug] = useState<string | null>(initialSession.slug);
  const [tenantToken, setTenantToken] = useState<string | null>(initialSession.token);

  const value = useMemo<AuthValue>(
    () => ({
      user,
      tenantSlug,
      tenantToken,
      isTenantUser: Boolean(tenantToken && tenantSlug),
      ready: true,
      login: async (email, password, companySlug) => {
        try {
          // 1. Authenticate against database; auto-discovering company workspace
          const res = await tenantApi.login(email, password, companySlug);
          const cleanSlug = res.company?.slug || companySlug || 'default';
          const companyName = res.company?.name || cleanSlug;

          const roleMapped: RoleName =
            res.user.role === 'COMPANY_ADMIN' ? 'Admin' : 'Project Manager';

          const tenantAccount: UserAccount = {
            id: res.user.id,
            name: `${res.user.firstName} ${res.user.lastName}`.trim() || res.user.email,
            email: res.user.email,
            password: '',
            role: roleMapped,
            phone: res.user.phoneNumber || '',
            designation:
              res.user.role === 'COMPANY_ADMIN'
                ? 'Company Administrator'
                : res.user.role === 'MANAGER'
                ? 'Project Manager'
                : 'Team Member'
          };

          localStorage.setItem(TENANT_TOKEN_KEY, res.token);
          localStorage.setItem(TENANT_SLUG_KEY, cleanSlug);
          localStorage.setItem('tenant.company_name', companyName);
          localStorage.setItem(TENANT_USER_KEY, JSON.stringify(tenantAccount));
          sessionStorage.setItem(SESSION_KEY, tenantAccount.id);

          setTenantToken(res.token);
          setTenantSlug(cleanSlug);
          setUser(tenantAccount);

          return tenantAccount;
        } catch (apiErr: any) {
          // If live database authentication returned an error, bubble it up to UI
          const msg = apiErr?.message;
          if (msg && !msg.includes('Failed to fetch')) {
            throw apiErr;
          }

          // 2. Offline fallback to mock accounts if backend is unreachable
          const match = users.find(
            (account) =>
              account.email.toLowerCase() === email.trim().toLowerCase() && account.password === password
          );
          if (!match) throw apiErr;

          sessionStorage.setItem(SESSION_KEY, match.id);
          setTenantSlug(null);
          setTenantToken(null);
          setUser(match);
          return match;
        }
      },
      resetPassword: (email, password) => {
        const match = users.find((account) => account.email.toLowerCase() === email.trim().toLowerCase());
        if (!match) return false;
        match.password = password;
        return true;
      },
      logout: () => {
        sessionStorage.removeItem(SESSION_KEY);
        localStorage.removeItem(TENANT_TOKEN_KEY);
        localStorage.removeItem(TENANT_SLUG_KEY);
        localStorage.removeItem(TENANT_USER_KEY);
        setUser(null);
        setTenantSlug(null);
        setTenantToken(null);
      }
    }),
    [user, tenantSlug, tenantToken]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider');
  return value;
}
