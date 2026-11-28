import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { CommandPalette } from '@/components/command-palette'
import { AndroidDrawer } from '@/components/layout/AndroidDrawer'
import { AndroidQuickHub } from '@/components/layout/AndroidQuickHub'
import { BottomNav } from '@/components/layout/BottomNav'
import { Sidebar } from '@/components/layout/Sidebar'
import { TopBar } from '@/components/layout/TopBar'
import { PageBoundary } from '@/components/page-boundary'
import { ShortcutsDialog } from '@/components/shortcuts-dialog'
import { useData } from '@/context/DataContext'
import { useUi } from '@/stores/ui'

function screenTitle(pathname: string) {
  if (pathname === '/dashboard') return { title: 'Home' }
  if (pathname === '/projects/new') return { title: 'New project', backTo: '/projects' }
  if (pathname.startsWith('/projects/')) return { title: 'Edit project', backTo: '/projects' }
  if (pathname === '/projects') return { title: 'Projects' }
  if (pathname === '/employees/new') return { title: 'New employee', backTo: '/employees' }
  if (pathname.startsWith('/employees/')) return { title: 'Edit employee', backTo: '/employees' }
  if (pathname === '/employees') return { title: 'Employees' }
  if (pathname === '/customers/new') return { title: 'New customer', backTo: '/customers' }
  if (pathname.startsWith('/customers/')) return { title: 'Customer details', backTo: '/customers' }
  if (pathname === '/customers') return { title: 'Customers' }
  if (pathname === '/contractors/new') return { title: 'New contractor', backTo: '/contractors' }
  if (pathname.startsWith('/contractors/')) return { title: 'Contractor details', backTo: '/contractors' }
  if (pathname === '/contractors') return { title: 'Contractors' }
  if (pathname === '/suppliers/new') return { title: 'New supplier', backTo: '/suppliers' }
  if (pathname.startsWith('/suppliers/')) return { title: 'Supplier details', backTo: '/suppliers' }
  if (pathname === '/suppliers') return { title: 'Suppliers' }
  if (pathname === '/items/new') return { title: 'New item', backTo: '/items' }
  if (pathname.startsWith('/items/')) return { title: 'Item details', backTo: '/items' }
  if (pathname === '/items') return { title: 'Items & Catalog' }
  if (pathname === '/workers/new') return { title: 'New worker', backTo: '/workers' }
  if (pathname.startsWith('/workers/')) return { title: 'Worker details', backTo: '/workers' }
  if (pathname === '/workers') return { title: 'Workers' }
  if (pathname === '/bookings/new') return { title: 'New booking', backTo: '/bookings' }
  if (pathname.startsWith('/bookings/')) return { title: 'Booking details', backTo: '/bookings' }
  if (pathname === '/bookings') return { title: 'Bookings' }
  if (pathname === '/follow-ups') return { title: 'Follow-ups' }
  if (pathname === '/purchase-requests/new') return { title: 'New purchase request', backTo: '/purchase-requests' }
  if (pathname.startsWith('/purchase-requests/')) return { title: 'Purchase request', backTo: '/purchase-requests' }
  if (pathname === '/purchase-requests') return { title: 'Purchase Requests' }
  if (pathname === '/stock-entries/new') return { title: 'New stock entry', backTo: '/stock-entries' }
  if (pathname.startsWith('/stock-entries/')) return { title: 'Stock entry', backTo: '/stock-entries' }
  if (pathname === '/stock-entries') return { title: 'Stock Entries' }
  if (pathname === '/stock-issues/new') return { title: 'New stock issue', backTo: '/stock-issues' }
  if (pathname.startsWith('/stock-issues/')) return { title: 'Stock issue', backTo: '/stock-issues' }
  if (pathname === '/stock-issues') return { title: 'Stock Issues' }
  if (pathname === '/payments') return { title: 'Payments' }
  if (pathname === '/income') return { title: 'Income' }
  if (pathname === '/expenditure') return { title: 'Expenditure' }
  if (pathname === '/reports') return { title: 'Reports' }
  if (pathname === '/site-logs/new') return { title: 'New site log', backTo: '/site-logs' }
  if (pathname.startsWith('/site-logs/')) return { title: 'Site log details', backTo: '/site-logs' }
  if (pathname === '/site-logs') return { title: 'Daily Site Logs' }
  if (pathname === '/machinery/new') return { title: 'Add machinery', backTo: '/machinery' }
  if (pathname.startsWith('/machinery/')) return { title: 'Machinery details', backTo: '/machinery' }
  if (pathname === '/machinery') return { title: 'Machinery & Fleet' }
  if (pathname === '/attendance') return { title: 'Worker Attendance' }
  if (pathname === '/profile') return { title: 'Profile' }
  if (pathname === '/company-admins') return { title: 'Company Admins & Team' }
  if (pathname === '/assign') return { title: 'Assign project', backTo: '/projects' }
  if (pathname === '/design') return { title: 'Design system' }
  return { title: 'BuildPro' }
}

export function AppShell() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const reduce = useReducedMotion()
  const { projects, projectFilter, setProjectFilter } = useData()
  const setCommandOpen = useUi((state) => state.setCommandOpen)
  const shortcutsOpen = useUi((state) => state.shortcutsOpen)
  const setShortcutsOpen = useUi((state) => state.setShortcutsOpen)
  const setDrawerOpen = useUi((state) => state.setDrawerOpen)
  const toggleSidebar = useUi((state) => state.toggleSidebar)
  const screen = screenTitle(pathname)
  const form = Boolean(screen.backTo)
  const projectSwitcher = pathname === '/employees' || pathname === '/assign'
  const touchStartRef = useRef<{ x: number; y: number } | null>(null)

  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0]
    if (touch && touch.clientX < 36) {
      touchStartRef.current = { x: touch.clientX, y: touch.clientY }
    } else {
      touchStartRef.current = null
    }
  }

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current) return
    const touch = e.changedTouches[0]
    if (!touch) return
    const dx = touch.clientX - touchStartRef.current.x
    const dy = Math.abs(touch.clientY - touchStartRef.current.y)
    touchStartRef.current = null

    if (dx > 64 && dy < 48) {
      if (screen.backTo) {
        navigate(screen.backTo)
      } else {
        setDrawerOpen(true)
      }
    }
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const target = event.target
      const typing =
        target instanceof HTMLElement &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setCommandOpen(!useUi.getState().commandOpen)
        return
      }
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'b') {
        event.preventDefault()
        toggleSidebar()
        return
      }
      if (!typing && event.key === '?') {
        event.preventDefault()
        setShortcutsOpen(true)
      }
      if (!typing && event.key.toLowerCase() === 'n' && pathname === '/employees') {
        event.preventDefault()
        navigate('/employees/new')
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [navigate, pathname, setCommandOpen, setShortcutsOpen, toggleSidebar])

  return (
    <div
      className="min-h-screen bg-background lg:flex"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-card focus:px-3 focus:py-2"
      >
        Skip to content
      </a>

      {/* Desktop Navigation Sidebar / Rail */}
      <Sidebar />

      {/* Android Slide-over Navigation Drawer */}
      <AndroidDrawer />

      {/* Android Material 3 Quick Actions & Modules Bottom Sheet */}
      <AndroidQuickHub />

      {/* Main Body */}
      <div className="flex min-w-0 flex-1 flex-col pb-[env(safe-area-inset-bottom)]">
        {/* Android Material Top App Bar */}
        <TopBar title={screen.title} backTo={screen.backTo} />

        {projectSwitcher && projects.length > 0 ? (
          <div className="flex items-center gap-1.5 overflow-x-auto border-b border-border/80 bg-background px-3 py-2 no-scrollbar lg:hidden">
            <button
              type="button"
              onClick={() => setProjectFilter('all')}
              className={`h-7 shrink-0 whitespace-nowrap rounded-full px-3 text-xs font-medium transition-all active:scale-95 cursor-pointer ${
                projectFilter === 'all'
                  ? 'bg-primary text-primary-foreground shadow-xs'
                  : 'border border-border bg-card text-foreground/80'
              }`}
            >
              All projects
            </button>
            {projects.map((project) => (
              <button
                key={project.id}
                type="button"
                onClick={() => setProjectFilter(project.id)}
                className={`h-7 shrink-0 whitespace-nowrap rounded-full px-3 text-xs font-medium transition-all active:scale-95 cursor-pointer ${
                  projectFilter === project.id
                    ? 'bg-primary text-primary-foreground shadow-xs'
                    : 'border border-border bg-card text-foreground/80'
                }`}
              >
                {project.name}
              </button>
            ))}
          </div>
        ) : null}

        <AnimatePresence mode="wait">
          <motion.main
            id="content"
            key={pathname}
            className={
              form
                ? 'flex-1 px-3 py-4 sm:px-6 sm:py-6 lg:px-8 lg:py-8'
                : 'flex-1 px-3 py-4 pb-26 sm:px-6 sm:py-6 sm:pb-26 lg:px-8 lg:py-8 lg:pb-8'
            }
            initial={reduce ? false : form ? { opacity: 0, x: 16 } : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            exit={reduce ? undefined : { opacity: 0 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
          >
            <PageBoundary resetKey={pathname}>
              <Outlet />
            </PageBoundary>
          </motion.main>
        </AnimatePresence>

        {/* Android Material Bottom Navigation Bar */}
        {form ? null : <BottomNav />}
      </div>

      <CommandPalette />
      <ShortcutsDialog open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />
    </div>
  )
}
