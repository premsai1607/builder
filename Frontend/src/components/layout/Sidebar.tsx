import { ChevronLeft, ChevronRight } from 'lucide-react'
import { NavLink, useLocation } from 'react-router-dom'
import { sidebarGroups } from '@/components/layout/nav'
import { soon } from '@/lib/soon'
import { cn } from '@/lib/utils'
import { useUi } from '@/stores/ui'

function active(to: string, pathname: string) {
  if (to === '/dashboard') return pathname === '/dashboard'
  return pathname === to || pathname.startsWith(`${to}/`)
}

export function Sidebar() {
  const { pathname } = useLocation()
  const collapsed = useUi((state) => state.sidebarCollapsed)
  const toggle = useUi((state) => state.toggleSidebar)

  return (
    <aside
      className={cn(
        'sticky top-0 hidden h-screen shrink-0 flex-col border-r border-border bg-card transition-[width] duration-200 lg:flex shadow-xs',
        collapsed ? 'w-[72px]' : 'w-64',
      )}
    >
      <div className={cn('flex h-14 items-center gap-3 px-4 border-b border-border', collapsed && 'justify-center px-2')}>
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary text-xs font-bold text-primary-foreground shadow-xs">BP</span>
        {collapsed ? null : (
          <div>
            <span className="block text-sm font-semibold tracking-tight text-foreground">BuildPro</span>
            <span className="block text-[11px] text-muted-foreground font-mono">Mobile & Fleet</span>
          </div>
        )}
      </div>
      <nav className="flex-1 space-y-4 overflow-y-auto px-2.5 py-4" aria-label="Main">
        {sidebarGroups.map((group) => (
          <div key={group.label}>
            {collapsed ? null : (
              <p className="px-3 pb-1 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">{group.label}</p>
            )}
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon
                if (!item.to) {
                  return (
                    <li key={item.label}>
                      <button
                        type="button"
                        title={item.label}
                        onClick={() => soon(item.label)}
                        className={cn(
                          'flex min-h-10 w-full items-center gap-3 rounded-full px-3.5 text-xs font-medium text-muted-foreground transition-colors duration-200 hover:bg-muted hover:text-foreground active:scale-[0.98]',
                          collapsed && 'justify-center px-0 w-10 h-10 mx-auto',
                        )}
                      >
                        <Icon size={18} aria-hidden />
                        {collapsed ? null : item.label}
                      </button>
                    </li>
                  )
                }
                const on = active(item.to, pathname)
                return (
                  <li key={item.label}>
                    <NavLink
                      to={item.to}
                      title={item.label}
                      className={cn(
                        'flex min-h-10 items-center gap-3 rounded-full px-3.5 text-xs transition-colors duration-200 active:scale-[0.98]',
                        on
                          ? 'bg-primary/15 font-semibold text-primary shadow-xs'
                          : 'font-medium text-foreground/80 hover:bg-muted hover:text-foreground',
                        collapsed && 'justify-center px-0 w-10 h-10 mx-auto',
                      )}
                    >
                      <Icon size={18} className={on ? 'text-primary' : 'text-muted-foreground'} aria-hidden />
                      {collapsed ? null : item.label}
                    </NavLink>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>
      <div className="p-2 border-t border-border">
        <button
          type="button"
          onClick={toggle}
          className="flex min-h-10 w-full items-center justify-center gap-2 rounded-full text-xs font-medium text-muted-foreground transition-colors duration-200 hover:bg-muted hover:text-foreground active:scale-95 cursor-pointer"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          {collapsed ? null : <span>Collapse</span>}
        </button>
      </div>
    </aside>
  )
}
