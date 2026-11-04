import {
  ArrowUpRight,
  Building2,
  ClipboardList,
  Contact,
  HardHat,
  IndianRupee,
  LayoutDashboard,
  Layers,
  Package,
  Plus,
  Truck,
  UserPlus,
  Users,
  Zap,
} from 'lucide-react'
import { useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { BottomSheet } from '@/components/ui/bottom-sheet'
import { cn } from '@/lib/utils'

export function BottomNav() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [quickOpsOpen, setQuickOpsOpen] = useState(false)
  const [servicesOpen, setServicesOpen] = useState(false)

  const isHome = pathname === '/dashboard'
  const isProjects = pathname.startsWith('/projects') || pathname === '/assign'
  const isPassbook = pathname.startsWith('/bookings')

  return (
    <>
      {/* PhonePe / Paytm Style Elevated Bottom Navigation Bar */}
      <nav
        className="fixed inset-x-0 bottom-0 z-[80] border-t border-border/80 bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden shadow-2xl"
        aria-label="Android Bottom Navigation"
      >
        <ul className="grid grid-cols-5 h-16 items-center px-1">
          {/* 1. Home */}
          <li>
            <NavLink
              to="/dashboard"
              className="flex h-full w-full flex-col items-center justify-center gap-1 active:scale-95 transition-transform"
            >
              <span
                className={cn(
                  'flex h-7 w-12 items-center justify-center rounded-full transition-all duration-200',
                  isHome ? 'bg-primary/20 text-primary font-bold' : 'text-muted-foreground',
                )}
              >
                <LayoutDashboard size={19} />
              </span>
              <span
                className={cn(
                  'text-[10px] tracking-tight transition-colors',
                  isHome ? 'font-bold text-primary' : 'font-medium text-muted-foreground',
                )}
              >
                Home
              </span>
            </NavLink>
          </li>

          {/* 2. Projects */}
          <li>
            <NavLink
              to="/projects"
              className="flex h-full w-full flex-col items-center justify-center gap-1 active:scale-95 transition-transform"
            >
              <span
                className={cn(
                  'flex h-7 w-12 items-center justify-center rounded-full transition-all duration-200',
                  isProjects ? 'bg-primary/20 text-primary font-bold' : 'text-muted-foreground',
                )}
              >
                <Building2 size={19} />
              </span>
              <span
                className={cn(
                  'text-[10px] tracking-tight transition-colors',
                  isProjects ? 'font-bold text-primary' : 'font-medium text-muted-foreground',
                )}
              >
                Projects
              </span>
            </NavLink>
          </li>

          {/* 3. Center Elevated Quick Pay & Operations Button (PhonePe / Paytm Signature) */}
          <li className="relative flex justify-center">
            <button
              type="button"
              onClick={() => setQuickOpsOpen(true)}
              className="group -mt-5 flex h-13 w-13 items-center justify-center rounded-full bg-gradient-to-tr from-primary to-indigo-600 text-white shadow-lg shadow-primary/40 ring-4 ring-card active:scale-90 transition-all duration-150 cursor-pointer"
              aria-label="Quick operations"
            >
              <Zap size={22} className="transition-transform group-hover:rotate-12 fill-white/20" />
            </button>
            <span className="absolute -bottom-1 text-[9px] font-bold text-primary tracking-tight">
              Quick Ops
            </span>
          </li>

          {/* 4. Passbook & Bookings */}
          <li>
            <NavLink
              to="/bookings"
              className="flex h-full w-full flex-col items-center justify-center gap-1 active:scale-95 transition-transform"
            >
              <span
                className={cn(
                  'flex h-7 w-12 items-center justify-center rounded-full transition-all duration-200',
                  isPassbook ? 'bg-primary/20 text-primary font-bold' : 'text-muted-foreground',
                )}
              >
                <IndianRupee size={19} />
              </span>
              <span
                className={cn(
                  'text-[10px] tracking-tight transition-colors',
                  isPassbook ? 'font-bold text-primary' : 'font-medium text-muted-foreground',
                )}
              >
                Passbook
              </span>
            </NavLink>
          </li>

          {/* 5. Services / Menu */}
          <li>
            <button
              type="button"
              onClick={() => setServicesOpen(true)}
              className="flex h-full w-full flex-col items-center justify-center gap-1 active:scale-95 transition-transform cursor-pointer"
            >
              <span
                className={cn(
                  'flex h-7 w-12 items-center justify-center rounded-full transition-all duration-200',
                  servicesOpen ? 'bg-primary/20 text-primary font-bold' : 'text-muted-foreground',
                )}
              >
                <Layers size={19} />
              </span>
              <span
                className={cn(
                  'text-[10px] tracking-tight transition-colors',
                  servicesOpen ? 'font-bold text-primary' : 'font-medium text-muted-foreground',
                )}
              >
                Services
              </span>
            </button>
          </li>
        </ul>
      </nav>

      {/* PhonePe / Paytm Style Quick Operations Bottom Sheet */}
      <BottomSheet
        open={quickOpsOpen}
        onClose={() => setQuickOpsOpen(false)}
        title="Quick Operations & Transfers"
      >
        <div className="py-2">
          <p className="mb-4 text-xs text-muted-foreground">
            Fast shortcuts for site operations, transactions, and bookings
          </p>

          <div className="grid grid-cols-4 gap-3">
            {/* 1. New Booking */}
            <button
              type="button"
              onClick={() => {
                setQuickOpsOpen(false)
                navigate('/bookings/new')
              }}
              className="flex flex-col items-center gap-1.5 active:scale-90 transition-transform cursor-pointer"
            >
              <div className="flex h-13 w-13 items-center justify-center rounded-2xl bg-purple-500/15 text-purple-600 dark:text-purple-400 border border-purple-500/20 shadow-xs">
                <Building2 size={22} />
              </div>
              <span className="text-[11px] font-semibold text-center text-foreground leading-tight">
                New Booking
              </span>
            </button>

            {/* 2. Pay Worker */}
            <button
              type="button"
              onClick={() => {
                setQuickOpsOpen(false)
                navigate('/workers')
              }}
              className="flex flex-col items-center gap-1.5 active:scale-90 transition-transform cursor-pointer"
            >
              <div className="flex h-13 w-13 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 shadow-xs">
                <HardHat size={22} />
              </div>
              <span className="text-[11px] font-semibold text-center text-foreground leading-tight">
                Pay Worker
              </span>
            </button>

            {/* 3. Issue Material */}
            <button
              type="button"
              onClick={() => {
                setQuickOpsOpen(false)
                navigate('/stock-issues/new')
              }}
              className="flex flex-col items-center gap-1.5 active:scale-90 transition-transform cursor-pointer"
            >
              <div className="flex h-13 w-13 items-center justify-center rounded-2xl bg-blue-500/15 text-blue-600 dark:text-blue-400 border border-blue-500/20 shadow-xs">
                <ArrowUpRight size={22} />
              </div>
              <span className="text-[11px] font-semibold text-center text-foreground leading-tight">
                Issue Stock
              </span>
            </button>

            {/* 4. Receive Stock */}
            <button
              type="button"
              onClick={() => {
                setQuickOpsOpen(false)
                navigate('/stock-entries/new')
              }}
              className="flex flex-col items-center gap-1.5 active:scale-90 transition-transform cursor-pointer"
            >
              <div className="flex h-13 w-13 items-center justify-center rounded-2xl bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20 shadow-xs">
                <Package size={22} />
              </div>
              <span className="text-[11px] font-semibold text-center text-foreground leading-tight">
                Receive Stock
              </span>
            </button>

            {/* 5. Add Customer */}
            <button
              type="button"
              onClick={() => {
                setQuickOpsOpen(false)
                navigate('/customers/new')
              }}
              className="flex flex-col items-center gap-1.5 active:scale-90 transition-transform cursor-pointer"
            >
              <div className="flex h-13 w-13 items-center justify-center rounded-2xl bg-teal-500/15 text-teal-600 dark:text-teal-400 border border-teal-500/20 shadow-xs">
                <UserPlus size={22} />
              </div>
              <span className="text-[11px] font-semibold text-center text-foreground leading-tight">
                Add Client
              </span>
            </button>

            {/* 6. New Project */}
            <button
              type="button"
              onClick={() => {
                setQuickOpsOpen(false)
                navigate('/projects/new')
              }}
              className="flex flex-col items-center gap-1.5 active:scale-90 transition-transform cursor-pointer"
            >
              <div className="flex h-13 w-13 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/20 shadow-xs">
                <Plus size={22} />
              </div>
              <span className="text-[11px] font-semibold text-center text-foreground leading-tight">
                New Project
              </span>
            </button>

            {/* 7. Purchase Request */}
            <button
              type="button"
              onClick={() => {
                setQuickOpsOpen(false)
                navigate('/purchase-requests/new')
              }}
              className="flex flex-col items-center gap-1.5 active:scale-90 transition-transform cursor-pointer"
            >
              <div className="flex h-13 w-13 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/20 shadow-xs">
                <ClipboardList size={22} />
              </div>
              <span className="text-[11px] font-semibold text-center text-foreground leading-tight">
                Purchase Req
              </span>
            </button>

            {/* 8. Add Employee */}
            <button
              type="button"
              onClick={() => {
                setQuickOpsOpen(false)
                navigate('/employees/new')
              }}
              className="flex flex-col items-center gap-1.5 active:scale-90 transition-transform cursor-pointer"
            >
              <div className="flex h-13 w-13 items-center justify-center rounded-2xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 shadow-xs">
                <Users size={22} />
              </div>
              <span className="text-[11px] font-semibold text-center text-foreground leading-tight">
                Add Staff
              </span>
            </button>
          </div>
        </div>
      </BottomSheet>

      {/* PhonePe / Paytm Style All Services Bottom Sheet */}
      <BottomSheet
        open={servicesOpen}
        onClose={() => setServicesOpen(false)}
        title="All Services & Modules"
      >
        <div className="space-y-5 py-2">
          {/* Section 1: Sales & CRM */}
          <div>
            <h3 className="mb-2.5 text-xs font-bold tracking-wider text-muted-foreground uppercase">
              Sales & CRM
            </h3>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => {
                  setServicesOpen(false)
                  navigate('/customers')
                }}
                className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-border/80 bg-muted/40 p-3 text-center active:scale-95 transition"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-teal-500/15 text-teal-600 dark:text-teal-400">
                  <Contact size={20} />
                </div>
                <span className="text-xs font-semibold text-foreground">Customers</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setServicesOpen(false)
                  navigate('/follow-ups')
                }}
                className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-border/80 bg-muted/40 p-3 text-center active:scale-95 transition"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-500/15 text-blue-600 dark:text-blue-400">
                  <ClipboardList size={20} />
                </div>
                <span className="text-xs font-semibold text-foreground">Follow-ups</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setServicesOpen(false)
                  navigate('/bookings')
                }}
                className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-border/80 bg-muted/40 p-3 text-center active:scale-95 transition"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-500/15 text-purple-600 dark:text-purple-400">
                  <Building2 size={20} />
                </div>
                <span className="text-xs font-semibold text-foreground">Bookings</span>
              </button>
            </div>
          </div>

          {/* Section 2: Materials & Inventory */}
          <div>
            <h3 className="mb-2.5 text-xs font-bold tracking-wider text-muted-foreground uppercase">
              Materials & Inventory
            </h3>
            <div className="grid grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() => {
                  setServicesOpen(false)
                  navigate('/items')
                }}
                className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-border/80 bg-muted/40 p-2.5 text-center active:scale-95 transition"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400">
                  <Package size={20} />
                </div>
                <span className="text-[11px] font-semibold text-foreground">Items</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setServicesOpen(false)
                  navigate('/purchase-requests')
                }}
                className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-border/80 bg-muted/40 p-2.5 text-center active:scale-95 transition"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-500/15 text-rose-600 dark:text-rose-400">
                  <ClipboardList size={20} />
                </div>
                <span className="text-[11px] font-semibold text-foreground">Purchases</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setServicesOpen(false)
                  navigate('/stock-entries')
                }}
                className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-border/80 bg-muted/40 p-2.5 text-center active:scale-95 transition"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-cyan-500/15 text-cyan-600 dark:text-cyan-400">
                  <Package size={20} />
                </div>
                <span className="text-[11px] font-semibold text-foreground">Entries</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setServicesOpen(false)
                  navigate('/stock-issues')
                }}
                className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-border/80 bg-muted/40 p-2.5 text-center active:scale-95 transition"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-400">
                  <Truck size={20} />
                </div>
                <span className="text-[11px] font-semibold text-foreground">Issues</span>
              </button>
            </div>
          </div>

          {/* Section 3: Team, Labor & Contractors */}
          <div>
            <h3 className="mb-2.5 text-xs font-bold tracking-wider text-muted-foreground uppercase">
              Team & Partners
            </h3>
            <div className="grid grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() => {
                  setServicesOpen(false)
                  navigate('/employees')
                }}
                className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-border/80 bg-muted/40 p-2.5 text-center active:scale-95 transition"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-500/15 text-blue-600 dark:text-blue-400">
                  <Users size={20} />
                </div>
                <span className="text-[11px] font-semibold text-foreground">Staff</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setServicesOpen(false)
                  navigate('/workers')
                }}
                className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-border/80 bg-muted/40 p-2.5 text-center active:scale-95 transition"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                  <HardHat size={20} />
                </div>
                <span className="text-[11px] font-semibold text-foreground">Workers</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setServicesOpen(false)
                  navigate('/contractors')
                }}
                className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-border/80 bg-muted/40 p-2.5 text-center active:scale-95 transition"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-500/15 text-orange-600 dark:text-orange-400">
                  <Truck size={20} />
                </div>
                <span className="text-[11px] font-semibold text-foreground">Contractors</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setServicesOpen(false)
                  navigate('/suppliers')
                }}
                className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-border/80 bg-muted/40 p-2.5 text-center active:scale-95 transition"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-teal-500/15 text-teal-600 dark:text-teal-400">
                  <Package size={20} />
                </div>
                <span className="text-[11px] font-semibold text-foreground">Suppliers</span>
              </button>
            </div>
          </div>
        </div>
      </BottomSheet>
    </>
  )
}
