import {
  Building2,
  CalendarCheck,
  LayoutDashboard,
  Package,
  User,
} from 'lucide-react'
import { NavLink, useLocation } from 'react-router-dom'
import { cn } from '@/lib/utils'

export function BottomNav() {
  const { pathname } = useLocation()

  const isHome = pathname === '/dashboard'
  const isProjects = pathname.startsWith('/projects') || pathname === '/assign'
  const isBookings = pathname.startsWith('/bookings')
  const isInventory =
    pathname.startsWith('/items') ||
    pathname.startsWith('/purchase-requests') ||
    pathname.startsWith('/stock-entries') ||
    pathname.startsWith('/stock-issues')
  const isProfile = pathname === '/profile'

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border/80 bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden shadow-xs"
      aria-label="Navigation"
    >
      <ul className="grid grid-cols-5 h-14 items-center">
        {/* 1. Home */}
        <li>
          <NavLink
            to="/dashboard"
            className="flex h-full w-full flex-col items-center justify-center gap-0.5 transition-colors active:scale-95"
          >
            <span
              className={cn(
                'flex h-7 w-11 items-center justify-center rounded-lg transition-colors',
                isHome ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              <LayoutDashboard size={18} />
            </span>
            <span
              className={cn(
                'text-[10px] tracking-tight transition-colors',
                isHome ? 'font-medium text-primary' : 'font-normal text-muted-foreground',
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
            className="flex h-full w-full flex-col items-center justify-center gap-0.5 transition-colors"
          >
            <span
              className={cn(
                'flex h-7 w-11 items-center justify-center rounded-lg transition-colors',
                isProjects ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              <Building2 size={18} />
            </span>
            <span
              className={cn(
                'text-[10px] tracking-tight transition-colors',
                isProjects ? 'font-medium text-primary' : 'font-normal text-muted-foreground',
              )}
            >
              Projects
            </span>
          </NavLink>
        </li>

        {/* 3. Bookings */}
        <li>
          <NavLink
            to="/bookings"
            className="flex h-full w-full flex-col items-center justify-center gap-0.5 transition-colors"
          >
            <span
              className={cn(
                'flex h-7 w-11 items-center justify-center rounded-lg transition-colors',
                isBookings ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              <CalendarCheck size={18} />
            </span>
            <span
              className={cn(
                'text-[10px] tracking-tight transition-colors',
                isBookings ? 'font-medium text-primary' : 'font-normal text-muted-foreground',
              )}
            >
              Bookings
            </span>
          </NavLink>
        </li>

        {/* 4. Inventory */}
        <li>
          <NavLink
            to="/items"
            className="flex h-full w-full flex-col items-center justify-center gap-0.5 transition-colors"
          >
            <span
              className={cn(
                'flex h-7 w-11 items-center justify-center rounded-lg transition-colors',
                isInventory ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              <Package size={18} />
            </span>
            <span
              className={cn(
                'text-[10px] tracking-tight transition-colors',
                isInventory ? 'font-medium text-primary' : 'font-normal text-muted-foreground',
              )}
            >
              Inventory
            </span>
          </NavLink>
        </li>

        {/* 5. Profile */}
        <li>
          <NavLink
            to="/profile"
            className="flex h-full w-full flex-col items-center justify-center gap-0.5 transition-colors"
          >
            <span
              className={cn(
                'flex h-7 w-11 items-center justify-center rounded-lg transition-colors',
                isProfile ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              <User size={18} />
            </span>
            <span
              className={cn(
                'text-[10px] tracking-tight transition-colors',
                isProfile ? 'font-medium text-primary' : 'font-normal text-muted-foreground',
              )}
            >
              Profile
            </span>
          </NavLink>
        </li>
      </ul>
    </nav>
  )
}
