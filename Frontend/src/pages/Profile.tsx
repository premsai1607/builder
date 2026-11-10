import { useNavigate } from 'react-router-dom'
import {
  Building2,
  Check,
  LogOut,
  Mail,
  Moon,
  Shield,
  Smartphone,
  Sun,
} from 'lucide-react'
import { PageFrame } from '@/components/ui/empty-state'
import { useAuth } from '@/context/AuthContext'
import { useUi } from '@/stores/ui'
import { toast } from 'sonner'

export function Profile() {
  const navigate = useNavigate()
  const { user, tenantSlug, logout } = useAuth()
  const theme = useUi((state) => state.theme)
  const setTheme = useUi((state) => state.setTheme)

  const initial = user?.name ? user.name.charAt(0).toUpperCase() : 'P'
  const companyDisplayName = tenantSlug
    ? (tenantSlug === 'prem' ? 'Prem Constructions' : tenantSlug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()))
    : (user?.name ? `${user.name} Constructions` : 'Prem Constructions')

  const handleLogout = () => {
    logout()
    toast.success('Signed out successfully')
    navigate('/login')
  }

  return (
    <PageFrame>
      <div className="mx-auto max-w-2xl space-y-4">
        {/* Page Header */}
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-base sm:text-lg font-semibold tracking-tight text-foreground">
              Profile
            </h1>
            <p className="text-xs text-muted-foreground">
              Account identity, tenant workspace, and application settings
            </p>
          </div>
          <span className="rounded-md bg-primary-soft px-2.5 py-1 font-mono text-xs font-medium text-primary">
            {user?.role || 'User'}
          </span>
        </div>

        {/* 1. Identity Card */}
        <div className="rounded-xl border border-border bg-card p-5 sm:p-6 shadow-xs">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-primary text-xl font-semibold text-primary-foreground shadow-xs">
              {initial}
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="truncate text-base sm:text-lg font-semibold text-foreground">
                {user?.name || 'Administrator'}
              </h2>
              <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <Mail size={14} />
                  <span className="truncate">{user?.email || 'admin@buildpro.internal'}</span>
                </span>
                <span>•</span>
                <span className="inline-flex items-center gap-1 font-mono">
                  <Shield size={14} />
                  <span>{user?.role || 'Company Admin'}</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 2. Workspace & Company Information */}
        <div className="rounded-xl border border-border bg-card p-4 sm:p-5 shadow-xs">
          <div className="mb-3 border-b border-border pb-2.5">
            <h3 className="text-xs sm:text-sm font-medium text-foreground">Workspace details</h3>
            <p className="text-[11px] text-muted-foreground">Organization tenancy and current site deployment.</p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-border bg-muted/30 p-3">
              <p className="text-[11px] font-medium text-muted-foreground">Company name</p>
              <div className="mt-1 flex items-center gap-2">
                <Building2 size={16} className="text-primary shrink-0" />
                <p className="text-xs sm:text-sm font-semibold text-foreground truncate">{companyDisplayName}</p>
              </div>
            </div>

            <div className="rounded-lg border border-border bg-muted/30 p-3">
              <p className="text-[11px] font-medium text-muted-foreground">Tenant domain slug</p>
              <div className="mt-1 flex items-center gap-2 font-mono">
                <Smartphone size={16} className="text-primary shrink-0" />
                <p className="text-xs sm:text-sm font-semibold text-foreground">{tenantSlug || 'master'}</p>
              </div>
            </div>
          </div>
        </div>

        {/* 3. Appearance & Theme Settings */}
        <div className="rounded-xl border border-border bg-card p-4 sm:p-5 shadow-xs">
          <div className="mb-3 border-b border-border pb-2.5">
            <h3 className="text-xs sm:text-sm font-medium text-foreground">Theme preference</h3>
            <p className="text-[11px] text-muted-foreground">Choose your interface display mode.</p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setTheme('light')}
              className={`flex items-center justify-between rounded-lg border p-3 text-left transition-colors cursor-pointer ${
                theme === 'light'
                  ? 'border-primary bg-primary-soft text-primary'
                  : 'border-border bg-card hover:bg-muted/40 text-foreground'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Sun size={18} />
                <span className="text-xs sm:text-sm font-medium">Light mode</span>
              </div>
              {theme === 'light' ? <Check size={16} className="text-primary" /> : null}
            </button>

            <button
              type="button"
              onClick={() => setTheme('dark')}
              className={`flex items-center justify-between rounded-lg border p-3 text-left transition-colors cursor-pointer ${
                theme === 'dark'
                  ? 'border-primary bg-primary-soft text-primary'
                  : 'border-border bg-card hover:bg-muted/40 text-foreground'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Moon size={18} />
                <span className="text-xs sm:text-sm font-medium">Dark mode</span>
              </div>
              {theme === 'dark' ? <Check size={16} className="text-primary" /> : null}
            </button>
          </div>
        </div>

        {/* 4. Security & Sign Out */}
        <div className="rounded-xl border border-border bg-card p-4 sm:p-5 shadow-xs">
          <div className="mb-3 border-b border-border pb-2.5">
            <h3 className="text-xs sm:text-sm font-medium text-foreground">Account session</h3>
            <p className="text-[11px] text-muted-foreground">Manage your current session on this device.</p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs text-muted-foreground">
              <span className="size-2 rounded-full bg-success" />
              <span>Session active · Logged in as {user?.email}</span>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="flex h-10 items-center justify-center gap-2 rounded-lg sm:rounded-xl border border-danger/30 bg-danger-soft px-4 text-xs sm:text-sm font-medium text-danger-solid hover:bg-danger/15 transition-colors cursor-pointer"
            >
              <LogOut size={16} />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      </div>
    </PageFrame>
  )
}
