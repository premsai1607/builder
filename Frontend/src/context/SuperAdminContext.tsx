import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { superAdminApi, type SuperAdminUser } from '@/services/superAdminApi';

interface SuperAdminContextValue {
  admin: SuperAdminUser | null;
  token: string | null;
  loading: boolean;
  login: (email: string, pass: string) => Promise<void>;
  logout: () => void;
  refreshProfile: () => Promise<void>;
}

const SuperAdminContext = createContext<SuperAdminContextValue | null>(null);

const TOKEN_KEY = 'superadmin.token';

export function SuperAdminProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY));
  const [admin, setAdmin] = useState<SuperAdminUser | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    async function init() {
      const savedToken = localStorage.getItem(TOKEN_KEY);
      if (!savedToken) {
        setLoading(false);
        return;
      }

      try {
        const res = await superAdminApi.getProfile();
        setAdmin(res.data.admin);
      } catch (err) {
        console.warn('Super Admin session invalid or expired:', err);
        localStorage.removeItem(TOKEN_KEY);
        setToken(null);
        setAdmin(null);
      } finally {
        setLoading(false);
      }
    }

    init();
  }, []);

  const login = async (email: string, pass: string) => {
    const res = await superAdminApi.login(email, pass);
    localStorage.setItem(TOKEN_KEY, res.data.token);
    setToken(res.data.token);
    setAdmin(res.data.admin);
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setAdmin(null);
  };

  const refreshProfile = async () => {
    try {
      const res = await superAdminApi.getProfile();
      setAdmin(res.data.admin);
    } catch {
      logout();
    }
  };

  return (
    <SuperAdminContext.Provider
      value={{
        admin,
        token,
        loading,
        login,
        logout,
        refreshProfile
      }}
    >
      {children}
    </SuperAdminContext.Provider>
  );
}

export function useSuperAdmin() {
  const ctx = useContext(SuperAdminContext);
  if (!ctx) {
    throw new Error('useSuperAdmin must be used within SuperAdminProvider');
  }
  return ctx;
}
