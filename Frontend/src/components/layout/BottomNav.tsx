import {
  Building2,
  ClipboardList,
  Contact,
  HardHat,
  LayoutDashboard,
  Package,
  Shield,
  Truck,
  Users,
} from 'lucide-react'
import { useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { BottomSheet } from '@/components/ui/bottom-sheet'
import { cn } from '@/lib/utils'

interface SheetItem {
  label: string
  to: string
  icon: any
  description?: string
}

const salesSheetItems: SheetItem[] = [
  { label: 'Customers', to: '/customers', icon: Contact, description: 'Client registry and CRM' },
  { label: 'Follow-ups', to: '/follow-ups', icon: ClipboardList, description: 'Calls and site visits' },
  { label: 'Bookings', to: '/bookings', icon: Building2, description: 'Property reservations' },
]

const peopleSheetItems: SheetItem[] = [
  { label: 'Company Admins', to: '/company-admins', icon: Shield, description: 'Administrative staff & credentials' },
  { label: 'Employees', to: '/employees', icon: Users, description: 'Office staff & management' },
  { label: 'Workers', to: '/workers', icon: HardHat, description: 'Site labor & workers' },
  { label: 'Contractors', to: '/contractors', icon: Truck, description: 'Sub-contracting partners' },
  { label: 'Suppliers', to: '/suppliers', icon: Package, description: 'Raw material vendors' },
]

const materialsSheetItems: SheetItem[] = [
  { label: 'Items & Catalog', to: '/items', icon: Package, description: 'Master inventory list' },
  { label: 'Purchase Requests', to: '/purchase-requests', icon: ClipboardList, description: 'Requisitions and approvals' },
  { label: 'Stock Entries', to: '/stock-entries', icon: Package, description: 'Incoming material shipments' },
  { label: 'Stock Issues', to: '/stock-issues', icon: Truck, description: 'Materials issued to site' },
]

export function BottomNav() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [sheet, setSheet] = useState<'sales' | 'people' | 'materials' | null>(null)

  const isHome = pathname === '/dashboard'
  const isProjects = pathname.startsWith('/projects') || pathname === '/assign'
  const isSales =
    pathname.startsWith('/customers') ||
    pathname.startsWith('/follow-ups') ||
    pathname.startsWith('/bookings')
  const isPeople =
    pathname.startsWith('/employees') ||
    pathname.startsWith('/workers') ||
    pathname.startsWith('/contractors') ||
    pathname.startsWith('/suppliers') ||
    pathname.startsWith('/company-admins')
  const isMaterials =
    pathname.startsWith('/items') ||
    pathname.startsWith('/purchase-requests') ||
    pathname.startsWith('/stock-entries') ||
    pathname.startsWith('/stock-issues')

  return (
    <>
      <nav
        className="fixed inset-x-0 bottom-0 z-[80] border-t border-border bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg lg:hidden shadow-lg"
        aria-label="Android Material Navigation Bar"
      >
        <ul className="grid grid-cols-5 h-18 py-1">
          {/* 1. Home */}
          <li>
            <NavLink
              to="/dashboard"
              className="flex h-full w-full flex-col items-center justify-center gap-1 active:scale-95 transition-transform"
            >
              <span
                className={cn(
                  'flex h-8 w-14 items-center justify-center rounded-full transition-all duration-200',
                  isHome ? 'bg-primary/20 text-primary font-bold' : 'text-muted-foreground',
                )}
              >
                <LayoutDashboard size={20} />
              </span>
              <span
                className={cn(
                  'text-[10px] tracking-tight transition-colors',
                  isHome ? 'font-semibold text-primary' : 'font-medium text-muted-foreground',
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
                  'flex h-8 w-14 items-center justify-center rounded-full transition-all duration-200',
                  isProjects ? 'bg-primary/20 text-primary font-bold' : 'text-muted-foreground',
                )}
              >
                <Building2 size={20} />
              </span>
              <span
                className={cn(
                  'text-[10px] tracking-tight transition-colors',
                  isProjects ? 'font-semibold text-primary' : 'font-medium text-muted-foreground',
                )}
              >
                Projects
              </span>
            </NavLink>
          </li>

          {/* 3. Sales */}
          <li>
            <button
              type="button"
              onClick={() => setSheet('sales')}
              className="flex h-full w-full flex-col items-center justify-center gap-1 active:scale-95 transition-transform cursor-pointer"
            >
              <span
                className={cn(
                  'flex h-8 w-14 items-center justify-center rounded-full transition-all duration-200',
                  isSales || sheet === 'sales' ? 'bg-primary/20 text-primary font-bold' : 'text-muted-foreground',
                )}
              >
                <Contact size={20} />
              </span>
              <span
                className={cn(
                  'text-[10px] tracking-tight transition-colors',
                  isSales || sheet === 'sales' ? 'font-semibold text-primary' : 'font-medium text-muted-foreground',
                )}
              >
                Sales
              </span>
            </button>
          </li>

          {/* 4. People */}
          <li>
            <button
              type="button"
              onClick={() => setSheet('people')}
              className="flex h-full w-full flex-col items-center justify-center gap-1 active:scale-95 transition-transform cursor-pointer"
            >
              <span
                className={cn(
                  'flex h-8 w-14 items-center justify-center rounded-full transition-all duration-200',
                  isPeople || sheet === 'people' ? 'bg-primary/20 text-primary font-bold' : 'text-muted-foreground',
                )}
              >
                <Users size={20} />
              </span>
              <span
                className={cn(
                  'text-[10px] tracking-tight transition-colors',
                  isPeople || sheet === 'people' ? 'font-semibold text-primary' : 'font-medium text-muted-foreground',
                )}
              >
                People
              </span>
            </button>
          </li>

          {/* 5. Materials */}
          <li>
            <button
              type="button"
              onClick={() => setSheet('materials')}
              className="flex h-full w-full flex-col items-center justify-center gap-1 active:scale-95 transition-transform cursor-pointer"
            >
              <span
                className={cn(
                  'flex h-8 w-14 items-center justify-center rounded-full transition-all duration-200',
                  isMaterials || sheet === 'materials' ? 'bg-primary/20 text-primary font-bold' : 'text-muted-foreground',
                )}
              >
                <Package size={20} />
              </span>
              <span
                className={cn(
                  'text-[10px] tracking-tight transition-colors',
                  isMaterials || sheet === 'materials' ? 'font-semibold text-primary' : 'font-medium text-muted-foreground',
                )}
              >
                Materials
              </span>
            </button>
          </li>
        </ul>
      </nav>

      {/* Android Bottom Sheets */}
      <BottomSheet open={sheet === 'sales'} onClose={() => setSheet(null)} title="Sales & CRM">
        <ul className="divide-y divide-border">
          {salesSheetItems.map((item) => {
            const Icon = item.icon
            const active = pathname.startsWith(item.to)
            return (
              <li key={item.to}>
                <button
                  type="button"
                  onClick={() => {
                    setSheet(null)
                    navigate(item.to)
                  }}
                  className={cn(
                    'flex min-h-14 w-full items-center gap-3.5 rounded-2xl px-3 text-left transition active:scale-[0.98]',
                    active ? 'bg-primary/10 text-primary font-semibold' : 'hover:bg-muted text-foreground',
                  )}
                >
                  <div className={cn(
                    'flex h-10 w-10 shrink-0 items-center justify-center rounded-full',
                    active ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground',
                  )}>
                    <Icon size={18} />
                  </div>
                  <div>
                    <p className="text-sm font-medium">{item.label}</p>
                    {item.description && (
                      <p className="text-xs text-muted-foreground">{item.description}</p>
                    )}
                  </div>
                </button>
              </li>
            )
          })}
        </ul>
      </BottomSheet>

      <BottomSheet open={sheet === 'people'} onClose={() => setSheet(null)} title="Team & Workforce">
        <ul className="divide-y divide-border">
          {peopleSheetItems.map((item) => {
            const Icon = item.icon
            const active = pathname.startsWith(item.to)
            return (
              <li key={item.to}>
                <button
                  type="button"
                  onClick={() => {
                    setSheet(null)
                    navigate(item.to)
                  }}
                  className={cn(
                    'flex min-h-14 w-full items-center gap-3.5 rounded-2xl px-3 text-left transition active:scale-[0.98]',
                    active ? 'bg-primary/10 text-primary font-semibold' : 'hover:bg-muted text-foreground',
                  )}
                >
                  <div className={cn(
                    'flex h-10 w-10 shrink-0 items-center justify-center rounded-full',
                    active ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground',
                  )}>
                    <Icon size={18} />
                  </div>
                  <div>
                    <p className="text-sm font-medium">{item.label}</p>
                    {item.description && (
                      <p className="text-xs text-muted-foreground">{item.description}</p>
                    )}
                  </div>
                </button>
              </li>
            )
          })}
        </ul>
      </BottomSheet>

      <BottomSheet open={sheet === 'materials'} onClose={() => setSheet(null)} title="Materials & Inventory">
        <ul className="divide-y divide-border">
          {materialsSheetItems.map((item) => {
            const Icon = item.icon
            const active = pathname.startsWith(item.to)
            return (
              <li key={item.to}>
                <button
                  type="button"
                  onClick={() => {
                    setSheet(null)
                    navigate(item.to)
                  }}
                  className={cn(
                    'flex min-h-14 w-full items-center gap-3.5 rounded-2xl px-3 text-left transition active:scale-[0.98]',
                    active ? 'bg-primary/10 text-primary font-semibold' : 'hover:bg-muted text-foreground',
                  )}
                >
                  <div className={cn(
                    'flex h-10 w-10 shrink-0 items-center justify-center rounded-full',
                    active ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground',
                  )}>
                    <Icon size={18} />
                  </div>
                  <div>
                    <p className="text-sm font-medium">{item.label}</p>
                    {item.description && (
                      <p className="text-xs text-muted-foreground">{item.description}</p>
                    )}
                  </div>
                </button>
              </li>
            )
          })}
        </ul>
      </BottomSheet>
    </>
  )
}
