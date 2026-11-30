import { AnimatePresence, motion } from 'framer-motion'
import {
  CalendarCheck,
  CalendarCheck2,
  ClipboardCheck,
  CreditCard,
  Truck,
  UserPlus,
  X,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useUi } from '@/stores/ui'

const quickActions = [
  { label: 'Site Log (DPR)', to: '/site-logs/new', icon: ClipboardCheck },
  { label: 'Attendance', to: '/attendance', icon: CalendarCheck2 },
  { label: 'New Booking', to: '/bookings/new', icon: CalendarCheck },
  { label: 'Issue Stock', to: '/stock-issues/new', icon: Truck },
  { label: 'Add Customer', to: '/customers/new', icon: UserPlus },
  { label: 'Record Payment', to: '/payments', icon: CreditCard },
]

export function AndroidQuickHub() {
  const navigate = useNavigate()
  const open = useUi((state) => state.quickHubOpen)
  const setOpen = useUi((state) => state.setQuickHubOpen)

  const go = (to: string) => {
    setOpen(false)
    navigate(to)
  }

  return (
    <AnimatePresence>
      {open ? (
        <>
          {/* Scrim */}
          <motion.div
            className="fixed inset-0 z-[85] bg-black/45 backdrop-blur-xs lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
          />

          {/* Material 3 Bottom Sheet */}
          <motion.section
            aria-label="Quick Actions"
            className="fixed inset-x-0 bottom-0 z-[86] rounded-t-3xl border-t border-border bg-card px-4 pt-3 pb-[calc(env(safe-area-inset-bottom)+1.25rem)] shadow-2xl lg:hidden"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 320 }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 260 }}
            dragElastic={0.15}
            onDragEnd={(_, info) => {
              if (info.offset.y > 90 || info.velocity.y > 400) {
                setOpen(false)
              }
            }}
          >
            {/* Drag Handle */}
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-border" />

            {/* Header */}
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-foreground tracking-tight">Quick Actions</h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-muted/40 text-muted-foreground transition active:scale-95 cursor-pointer"
                aria-label="Close quick actions"
              >
                <X size={16} />
              </button>
            </div>

            {/* 2-Column Tactile Field Actions */}
            <div className="grid grid-cols-2 gap-2.5">
              {quickActions.map((item) => {
                const Icon = item.icon
                return (
                  <button
                    key={item.to}
                    type="button"
                    onClick={() => go(item.to)}
                    className="flex items-center gap-3 rounded-2xl border border-border bg-background p-3 text-left transition active:scale-[0.97] hover:border-primary/40 cursor-pointer"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Icon size={18} />
                    </span>
                    <span className="text-xs font-medium text-foreground leading-tight">{item.label}</span>
                  </button>
                )
              })}
            </div>
          </motion.section>
        </>
      ) : null}
    </AnimatePresence>
  )
}
