import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import * as Popover from '@radix-ui/react-popover'
import {
  ArrowLeft,
  Bell,
  ChevronDown,
  Menu,
  Search,
} from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { useData } from '@/context/DataContext'
import { useUi } from '@/stores/ui'

const mac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform)

export function TopBar({ title, backTo }: { title: string; backTo?: string }) {
  const { pathname } = useLocation()
  const { user, tenantSlug, logout } = useAuth()
  const { projects, projectFilter, setProjectFilter, notifications, markNotificationsRead } = useData()
  const setCommandOpen = useUi((state) => state.setCommandOpen)
  const setDrawerOpen = useUi((state) => state.setDrawerOpen)
  const setTheme = useUi((state) => state.setTheme)
  const unread = notifications.filter((item) => !item.read).length

  const initial = user?.name ? user.name.charAt(0).toUpperCase() : 'P'
  const isDashboard = pathname === '/dashboard'

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
  const companyDisplayName = tenantSlug
    ? (tenantSlug === 'prem' ? 'Prem Constructions' : tenantSlug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()))
    : (user?.name ? `${user.name} Constructions` : 'Prem Constructions')

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-border/80 bg-background/90 px-3.5 backdrop-blur-md lg:px-6 shadow-xs">
      {/* Left: Navigation Icon + Title / Greeting */}
      <div className="flex min-w-0 items-center gap-3">
        {backTo ? (
          <Link
            to={backTo}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-border bg-card text-foreground shadow-xs transition-colors hover:bg-muted active:scale-95"
            aria-label="Go back"
          >
            <ArrowLeft size={19} />
          </Link>
        ) : (
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-border bg-card text-foreground shadow-xs transition-colors hover:bg-muted active:scale-95 cursor-pointer"
            aria-label="Open menu"
          >
            <Menu size={19} />
          </button>
        )}

        <div className="min-w-0">
          <p className="text-[11px] font-medium text-muted-foreground leading-none">
            {isDashboard ? greeting : 'BuildPro'}
          </p>
          <h1 className="truncate text-sm sm:text-base font-bold text-foreground tracking-tight mt-1">
            {isDashboard ? companyDisplayName : title}
          </h1>
        </div>
      </div>

      {/* Middle Desktop Search & Project Filter */}
      <div className="hidden min-w-0 flex-1 items-center justify-center gap-3 px-4 lg:flex">
        <button
          type="button"
          onClick={() => setCommandOpen(true)}
          className="flex h-10 w-full max-w-sm items-center gap-2.5 rounded-2xl border border-border bg-card px-3.5 text-xs text-muted-foreground transition-colors hover:bg-background hover:text-foreground shadow-xs cursor-pointer"
        >
          <Search size={15} />
          <span className="flex-1 text-left">Search…</span>
          <kbd className="rounded-md border border-border bg-muted px-1.5 py-0.5 text-[10px] font-mono">{mac ? '⌘K' : 'Ctrl K'}</kbd>
        </button>

        {pathname === '/employees' || pathname === '/projects' || pathname === '/assign' ? (
          <div className="relative">
            <select
              value={projectFilter}
              onChange={(event) => setProjectFilter(event.target.value)}
              className="h-10 appearance-none rounded-2xl border border-border bg-card pr-8 pl-3.5 text-xs font-medium text-foreground shadow-xs cursor-pointer"
              aria-label="Project switcher"
            >
              <option value="all">All projects</option>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-muted-foreground" size={14} />
          </div>
        ) : null}
      </div>

      {/* Right Section: Action Icons */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          className="flex h-10 w-10 items-center justify-center rounded-2xl border border-border bg-card text-foreground shadow-xs transition-colors hover:bg-muted active:scale-95 cursor-pointer"
          aria-label="Search"
          onClick={() => setCommandOpen(true)}
        >
          <Search size={17} />
        </button>

        {/* Notifications Popover */}
        <Popover.Root>
          <Popover.Trigger asChild>
            <button
              type="button"
              className="relative flex h-10 w-10 items-center justify-center rounded-2xl border border-border bg-card text-foreground shadow-xs transition-colors hover:bg-muted active:scale-95 cursor-pointer"
              aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`}
              onClick={markNotificationsRead}
            >
              <Bell size={17} />
              {unread ? (
                <span className="absolute top-2 right-2 flex h-2 w-2 rounded-full bg-rose-500 ring-2 ring-card" />
              ) : null}
            </button>
          </Popover.Trigger>
          <Popover.Portal>
            <Popover.Content align="end" sideOffset={8} className="z-50 w-80 rounded-2xl border border-border bg-card p-3 shadow-popover">
              <div className="flex items-center justify-between pb-2 border-b border-border">
                <p className="text-xs font-semibold text-foreground uppercase tracking-wider">Notifications</p>
                {unread ? <span className="text-[10px] bg-primary-soft text-primary font-bold px-2 py-0.5 rounded-full">{unread} new</span> : null}
              </div>
              <ul className="mt-2 divide-y divide-border">
                {notifications.length === 0 ? (
                  <li className="py-4 text-center text-xs text-muted-foreground">No notifications yet</li>
                ) : (
                  notifications.map((item) => (
                    <li key={item.id} className="py-2.5 hover:bg-muted/50 rounded-xl px-2 transition">
                      <p className="text-xs font-medium text-foreground">{item.title}</p>
                      <p className="text-[11px] text-muted-foreground mt-0.5">{item.body}</p>
                      <p className="mt-1 text-[10px] text-muted-foreground/80 font-mono">{item.time}</p>
                    </li>
                  ))
                )}
              </ul>
            </Popover.Content>
          </Popover.Portal>
        </Popover.Root>

        {/* Profile Avatar Dropdown */}
        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <button
              type="button"
              className="hidden lg:flex h-10 items-center gap-2 rounded-2xl border border-border bg-card px-2.5 shadow-xs transition hover:bg-muted active:scale-95 cursor-pointer"
              aria-label="Profile menu"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-primary-soft font-semibold text-xs text-primary shadow-xs">
                {initial}
              </span>
              <span className="text-left pr-1">
                <span className="block text-xs font-semibold text-foreground leading-tight">{user?.name}</span>
                <span className="block text-[10px] text-muted-foreground">{user?.role}</span>
              </span>
            </button>
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content align="end" sideOffset={8} className="z-50 w-60 rounded-2xl border border-border bg-card p-2 shadow-popover">
              <div className="px-3 py-2 border-b border-border">
                <p className="text-xs font-semibold text-foreground">{user?.name}</p>
                <p className="text-[11px] text-muted-foreground truncate">{user?.email}</p>
              </div>

              <div className="py-1.5">
                <p className="px-3 pt-1 text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">Theme</p>
                <div className="grid grid-cols-2 gap-1 p-1">
                  <button
                    type="button"
                    onClick={() => setTheme('light')}
                    className="flex h-8 items-center justify-center rounded-xl text-xs font-medium hover:bg-muted text-foreground transition cursor-pointer"
                  >
                    Light
                  </button>
                  <button
                    type="button"
                    onClick={() => setTheme('dark')}
                    className="flex h-8 items-center justify-center rounded-xl text-xs font-medium hover:bg-muted text-foreground transition cursor-pointer"
                  >
                    Dark
                  </button>
                </div>
              </div>

              <div className="border-t border-border pt-1">
                <DropdownMenu.Item
                  className="flex min-h-9 cursor-pointer items-center rounded-xl px-3 text-xs font-medium text-destructive transition hover:bg-destructive/10 outline-none"
                  onSelect={() => logout()}
                >
                  Sign Out
                </DropdownMenu.Item>
              </div>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      </div>
    </header>
  )
}
