import { AnimatePresence, motion } from 'framer-motion'
import {
  Building2,
  ClipboardList,
  Contact,
  HardHat,
  LayoutDashboard,
  LogOut,
  Moon,
  Package,
  Palette,
  Shield,
  Sun,
  Truck,
  UserPlus,
  Users,
  X,
} from 'lucide-react'
import { NavLink, useLocation } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { cn } from '@/lib/utils'
import { useUi } from '@/stores/ui'

interface DrawerItem {
  label: string
  to: string
  icon: any
}

interface DrawerSection {
  title: string
  items: DrawerItem[]
}

const sections: DrawerSection[] = [
  {
    title: 'Overview',
    items: [
      { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
      { label: 'Projects', to: '/projects', icon: Building2 },
      { label: 'Assign Project', to: '/assign', icon: UserPlus },
    ],
  },
  {
    title: 'Sales & CRM',
    items: [
      { label: 'Customers', to: '/customers', icon: Contact },
      { label: 'Follow-ups', to: '/follow-ups', icon: ClipboardList },
      { label: 'Bookings', to: '/bookings', icon: Building2 },
    ],
  },
  {
    title: 'Team & Workforce',
    items: [
      { label: 'Company Admins', to: '/company-admins', icon: Shield },
      { label: 'Employees', to: '/employees', icon: Users },
      { label: 'Workers', to: '/workers', icon: HardHat },
      { label: 'Contractors', to: '/contractors', icon: Truck },
      { label: 'Suppliers', to: '/suppliers', icon: Package },
    ],
  },
  {
    title: 'Materials & Stock',
    items: [
      { label: 'Items & Catalog', to: '/items', icon: Package },
      { label: 'Purchase Requests', to: '/purchase-requests', icon: ClipboardList },
      { label: 'Stock Entries', to: '/stock-entries', icon: Package },
      { label: 'Stock Issues', to: '/stock-issues', icon: Truck },
    ],
  },
  {
    title: 'Preferences',
    items: [
      { label: 'Design System', to: '/design', icon: Palette },
    ],
  },
]

export function AndroidDrawer() {
  const { pathname } = useLocation()
  const { user, tenantSlug, logout } = useAuth()
  const open = useUi((state) => state.drawerOpen)
  const setOpen = useUi((state) => state.setDrawerOpen)
  const theme = useUi((state) => state.theme)
  const setTheme = useUi((state) => state.setTheme)

  const initial = user?.name ? user.name.charAt(0).toUpperCase() : 'U'

  return (
    <AnimatePresence>
      {open ? (
        <>
          {/* Scrim Overlay */}
          <motion.div
            className="fixed inset-0 z-[89] bg-black/50 backdrop-blur-xs"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
          />

          {/* Android Navigation Drawer Panel */}
          <motion.aside
            className="fixed inset-y-0 left-0 z-[90] flex w-80 max-w-[85vw] flex-col border-r border-border bg-card shadow-2xl"
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 300 }}
          >
            {/* Header / Account Card (Material You) */}
            <div className="relative border-b border-border bg-gradient-to-b from-primary/10 via-card to-card p-5 pt-8">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground active:scale-95"
                aria-label="Close navigation drawer"
              >
                <X size={18} />
              </button>

              <div className="flex items-center gap-3.5">
                <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-full bg-primary text-xl font-bold text-primary-foreground shadow-sm ring-4 ring-primary/20">
                  {initial}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-base font-semibold text-foreground">
                    {user?.name || 'Company User'}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {user?.email || 'user@company.com'}
                  </p>
                </div>
              </div>

              {tenantSlug ? (
                <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-primary/10 px-3 py-1 font-mono text-[11px] font-medium text-primary">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                  <span>tenant_{tenantSlug.replace(/-/g, '_')}</span>
                </div>
              ) : null}
            </div>

            {/* Scrollable Navigation List */}
            <div className="flex-1 overflow-y-auto px-2 py-3" tabIndex={-1}>
              {sections.map((section) => (
                <div key={section.title} className="mb-4">
                  <p className="px-4 py-1 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                    {section.title}
                  </p>
                  <ul className="mt-1 space-y-0.5">
                    {section.items.map((item) => {
                      const Icon = item.icon
                      const isActive =
                        item.to === '/dashboard'
                          ? pathname === '/dashboard'
                          : pathname.startsWith(item.to)

                      return (
                        <li key={item.to}>
                          <NavLink
                            to={item.to}
                            onClick={() => setOpen(false)}
                            className={cn(
                              'flex min-h-11 items-center gap-3.5 rounded-full px-4 text-sm font-medium transition-colors active:scale-[0.98]',
                              isActive
                                ? 'bg-primary/15 font-semibold text-primary shadow-xs'
                                : 'text-foreground/80 hover:bg-muted hover:text-foreground',
                            )}
                          >
                            <Icon size={19} className={isActive ? 'text-primary' : 'text-muted-foreground'} />
                            <span>{item.label}</span>
                          </NavLink>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              ))}
            </div>

            {/* Bottom Actions Footer */}
            <div className="border-t border-border bg-card p-3">
              <div className="flex items-center justify-between gap-2 px-2 pb-2">
                <span className="text-xs font-medium text-muted-foreground">Theme</span>
                <div className="flex items-center gap-1 rounded-full border border-border bg-muted/60 p-1">
                  <button
                    type="button"
                    onClick={() => setTheme('light')}
                    className={cn(
                      'flex h-7 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium transition',
                      theme === 'light' ? 'bg-card text-foreground shadow-xs' : 'text-muted-foreground',
                    )}
                  >
                    <Sun size={13} />
                    <span>Light</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTheme('dark')}
                    className={cn(
                      'flex h-7 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium transition',
                      theme === 'dark' ? 'bg-card text-foreground shadow-xs' : 'text-muted-foreground',
                    )}
                  >
                    <Moon size={13} />
                    <span>Dark</span>
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setOpen(false)
                  logout()
                }}
                className="flex min-h-11 w-full items-center gap-3 rounded-full px-4 text-sm font-medium text-destructive transition hover:bg-destructive/10 active:scale-[0.98]"
              >
                <LogOut size={18} />
                <span>Sign Out</span>
              </button>
            </div>
          </motion.aside>
        </>
      ) : null}
    </AnimatePresence>
  )
}

