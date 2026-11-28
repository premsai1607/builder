import { AnimatePresence, motion } from 'framer-motion'
import {
  BarChart3,
  Building2,
  CalendarCheck2,
  ClipboardCheck,
  ClipboardList,
  Contact,
  CreditCard,
  HardHat,
  LayoutDashboard,
  Moon,
  Package,
  Palette,
  Receipt,
  Shield,
  Sun,
  Truck,
  UserPlus,
  Users,
  Wrench,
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
    title: 'Site Operations',
    items: [
      { label: 'Daily Site Logs', to: '/site-logs', icon: ClipboardCheck },
      { label: 'Worker Attendance', to: '/attendance', icon: CalendarCheck2 },
      { label: 'Machinery & Fleet', to: '/machinery', icon: Wrench },
    ],
  },
  {
    title: 'Finance & Accounts',
    items: [
      { label: 'Payments', to: '/payments', icon: CreditCard },
      { label: 'Income', to: '/income', icon: Receipt },
      { label: 'Expenditure', to: '/expenditure', icon: Receipt },
    ],
  },
  {
    title: 'Analytics',
    items: [
      { label: 'Reports', to: '/reports', icon: BarChart3 },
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
  const { user } = useAuth()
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
            className="fixed inset-0 z-[89] bg-black/50 backdrop-blur-xs lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
          />

          {/* Android Navigation Drawer Panel */}
          <motion.aside
            className="fixed inset-y-0 left-0 z-[90] flex w-80 max-w-[85vw] flex-col border-r border-border bg-card shadow-2xl lg:hidden"
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 300 }}
          >
            {/* Header / Account Card */}
            <div className="relative border-b border-border bg-card p-4 pt-6">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition hover:bg-muted hover:text-foreground active:scale-95 cursor-pointer"
                aria-label="Close navigation drawer"
              >
                <X size={16} />
              </button>

              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary text-base font-semibold text-primary-foreground shadow-xs">
                  {initial}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {user?.name || 'Company User'}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {user?.email || 'user@company.com'}
                  </p>
                </div>
              </div>

              {user?.role ? (
                <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-md border border-border bg-muted/40 px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                  <span>{user.role}</span>
                </div>
              ) : null}
            </div>

            {/* Scrollable Navigation List */}
            <div className="flex-1 overflow-y-auto px-2 py-3" tabIndex={-1}>
              {sections.map((section) => (
                <div key={section.title} className="mb-4">
                  <p className="px-3 py-1 text-[11px] font-medium text-muted-foreground">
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
                              'flex h-9 items-center gap-2.5 rounded-lg px-3 text-xs font-medium transition-colors',
                              isActive
                                ? 'bg-primary/10 text-primary font-medium'
                                : 'text-foreground/80 hover:bg-muted/60 hover:text-foreground',
                            )}
                          >
                            <Icon size={16} className={isActive ? 'text-primary' : 'text-muted-foreground'} />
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
              <div className="flex items-center justify-between gap-2 px-1">
                <span className="text-xs font-medium text-muted-foreground">Theme</span>
                <div className="flex items-center gap-1 rounded-lg border border-border bg-muted/40 p-1">
                  <button
                    type="button"
                    onClick={() => setTheme('light')}
                    className={cn(
                      'flex h-7 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition cursor-pointer',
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
                      'flex h-7 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition cursor-pointer',
                      theme === 'dark' ? 'bg-card text-foreground shadow-xs' : 'text-muted-foreground',
                    )}
                  >
                    <Moon size={13} />
                    <span>Dark</span>
                  </button>
                </div>
              </div>
            </div>
          </motion.aside>
        </>
      ) : null}
    </AnimatePresence>
  )
}

