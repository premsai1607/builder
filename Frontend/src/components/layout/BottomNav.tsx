import { motion } from 'framer-motion'
import {
  Building2,
  CalendarCheck,
  LayoutDashboard,
  LayoutGrid,
  User,
} from 'lucide-react'
import { NavLink, useLocation } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { useUi } from '@/stores/ui'

export function BottomNav() {
  const { pathname } = useLocation()
  const quickHubOpen = useUi((state) => state.quickHubOpen)
  const setQuickHubOpen = useUi((state) => state.setQuickHubOpen)

  const isHome = pathname === '/dashboard'
  const isProjects = pathname.startsWith('/projects') || pathname === '/assign'
  const isBookings = pathname.startsWith('/bookings')
  const isProfile = pathname === '/profile'

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border/80 bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden shadow-xs"
      aria-label="Navigation"
    >
      <ul className="grid grid-cols-5 h-16 items-center px-1">
        {/* 1. Home */}
        <li className="h-full">
          <NavLink
            to="/dashboard"
            className="flex h-full w-full flex-col items-center justify-center gap-1 transition-transform active:scale-95"
          >
            <span className="relative flex h-7 w-14 items-center justify-center rounded-full">
              {isHome && (
                <motion.span
                  layoutId="android-nav-pill"
                  className="absolute inset-0 rounded-full bg-primary/15"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                />
              )}
              <LayoutDashboard
                size={18}
                className={cn('relative z-10', isHome ? 'text-primary' : 'text-muted-foreground')}
              />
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
        <li className="h-full">
          <NavLink
            to="/projects"
            className="flex h-full w-full flex-col items-center justify-center gap-1 transition-transform active:scale-95"
          >
            <span className="relative flex h-7 w-14 items-center justify-center rounded-full">
              {isProjects && (
                <motion.span
                  layoutId="android-nav-pill"
                  className="absolute inset-0 rounded-full bg-primary/15"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                />
              )}
              <Building2
                size={18}
                className={cn('relative z-10', isProjects ? 'text-primary' : 'text-muted-foreground')}
              />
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

        {/* 3. Center Android Quick Hub Trigger */}
        <li className="flex h-full items-center justify-center">
          <button
            type="button"
            onClick={() => setQuickHubOpen(!quickHubOpen)}
            aria-label="Open quick actions and modules"
            className={cn(
              'flex h-11 w-14 items-center justify-center rounded-2xl shadow-sm transition-all active:scale-92 cursor-pointer',
              quickHubOpen
                ? 'bg-foreground text-background'
                : 'bg-primary text-primary-foreground',
            )}
          >
            <LayoutGrid size={20} />
          </button>
        </li>

        {/* 4. Bookings */}
        <li className="h-full">
          <NavLink
            to="/bookings"
            className="flex h-full w-full flex-col items-center justify-center gap-1 transition-transform active:scale-95"
          >
            <span className="relative flex h-7 w-14 items-center justify-center rounded-full">
              {isBookings && (
                <motion.span
                  layoutId="android-nav-pill"
                  className="absolute inset-0 rounded-full bg-primary/15"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                />
              )}
              <CalendarCheck
                size={18}
                className={cn('relative z-10', isBookings ? 'text-primary' : 'text-muted-foreground')}
              />
            </span>
            <span
              className={cn(
                'text-[10px] tracking-tight transition-colors',
                isBookings ? 'font-semibold text-primary' : 'font-medium text-muted-foreground',
              )}
            >
              Bookings
            </span>
          </NavLink>
        </li>

        {/* 5. Profile */}
        <li className="h-full">
          <NavLink
            to="/profile"
            className="flex h-full w-full flex-col items-center justify-center gap-1 transition-transform active:scale-95"
          >
            <span className="relative flex h-7 w-14 items-center justify-center rounded-full">
              {isProfile && (
                <motion.span
                  layoutId="android-nav-pill"
                  className="absolute inset-0 rounded-full bg-primary/15"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                />
              )}
              <User
                size={18}
                className={cn('relative z-10', isProfile ? 'text-primary' : 'text-muted-foreground')}
              />
            </span>
            <span
              className={cn(
                'text-[10px] tracking-tight transition-colors',
                isProfile ? 'font-semibold text-primary' : 'font-medium text-muted-foreground',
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
