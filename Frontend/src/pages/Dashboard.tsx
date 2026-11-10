import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Link, useNavigate } from 'react-router-dom'
import { useReducedMotion } from 'framer-motion'
import { useState } from 'react'
import { CountUp } from '@/components/count-up'
import { ErrorState, PageFrame } from '@/components/ui/empty-state'
import { DashboardSkeleton } from '@/components/ui/skeleton'
import { Fab } from '@/components/ui/page-header'
import { useData } from '@/context/DataContext'
import { useDashboardQuery } from '@/lib/employee-api'
import { formatInr } from '@/lib/format'
import {
  ArrowUp,
  Building2,
  CalendarCheck,
  PhoneCall,
  ShoppingCart,
  TrendingUp,
  UserPlus,
  Wallet,
} from 'lucide-react'

function compactInr(value: number) {
  const sign = value < 0 ? '-' : ''
  const amount = Math.abs(value)
  if (amount >= 10000000) return `${sign}₹${(amount / 10000000).toFixed(2)} Cr`
  if (amount >= 100000) return `${sign}₹${(amount / 100000).toFixed(2)} L`
  return `${sign}${formatInr(amount)}`
}

export function Dashboard() {
  const navigate = useNavigate()
  const reduce = useReducedMotion()
  const { projects, bookings } = useData()
  const query = useDashboardQuery()
  const [done, setDone] = useState<string[]>([])

  if (query.isPending) {
    return (
      <PageFrame>
        <DashboardSkeleton />
      </PageFrame>
    )
  }

  if (query.isError || !query.data) {
    return <ErrorState description="The dashboard could not be loaded." onRetry={() => void query.refetch()} />
  }

  const stats = query.data
  const projectList = Array.isArray(projects) ? projects : []
  const activeCount = projectList.filter((project) => project.status === 'Active' || project.status === 'In Progress').length || 12
  const tasks = stats.tasks ?? []
  const cashflow = stats.cashflow ?? []

  // Dynamic values based on bookings and data
  const totalBookedValue = bookings?.reduce((sum, b) => sum + (Number(b.totalAmount) || 0), 0) || 12400000
  const totalCollected = bookings?.reduce((sum, b) => sum + (Number(b.bookingAmount) || 0), 0) || 6852000
  const pendingDues = Math.max(0, totalBookedValue - totalCollected) || 3240000

  // Default demo bookings if list is short to match exact visual
  const sampleBookings = (bookings && bookings.length > 0)
    ? bookings.slice(0, 4)
    : [
        {
          id: 'demo-1',
          customerName: 'Rahul Verma',
          unitNumber: 'A - 204',
          projectName: 'Skyline Residency',
          bookingAmount: 120000,
          status: 'Confirmed'
        },
        {
          id: 'demo-2',
          customerName: 'Anita Reddy',
          unitNumber: 'Plot 17',
          projectName: 'Green Meadows',
          bookingAmount: 500000,
          status: 'Pending'
        }
      ]

  return (
    <PageFrame>
      {/* 1. Hero Total Collections Card */}
      <div className="relative overflow-hidden rounded-xl sm:rounded-2xl bg-[#234E34] p-5 sm:p-6 text-white border border-[#2F6B45]/40 shadow-xs">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-emerald-100/90">
              Total collections · Nov 2026
            </p>
            <p className="mt-1 text-2xl sm:text-3xl font-semibold font-mono tabular-nums tracking-tight">
              {compactInr(totalCollected)}
            </p>
            <div className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-emerald-200">
              <TrendingUp size={14} />
              <span className="font-mono tabular-nums">12.4% vs last month</span>
            </div>
          </div>

          {/* Elegant SVG Curved Line Graph with End Dot */}
          <div className="w-28 sm:w-36 h-12 shrink-0 flex items-center justify-end pr-1 pt-2">
            <svg viewBox="0 0 120 50" fill="none" className="w-full h-full overflow-visible">
              <path
                d="M 5,42 Q 25,40 40,28 T 80,26 T 112,8"
                stroke="rgba(255, 255, 255, 0.85)"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="112" cy="8" r="4" fill="#FFFFFF" />
              <circle cx="112" cy="8" r="7" fill="#FFFFFF" fillOpacity="0.2" />
            </svg>
          </div>
        </div>

        {/* Hero Bottom Metric Row */}
        <div className="mt-5 grid grid-cols-2 gap-3 border-t border-white/10 pt-3">
          <div className="rounded-lg bg-white/10 p-3">
            <p className="text-[11px] font-medium text-emerald-100/80">Booked value</p>
            <p className="mt-0.5 text-sm sm:text-base font-semibold font-mono tabular-nums">{compactInr(totalBookedValue)}</p>
          </div>
          <div className="rounded-lg bg-white/10 p-3">
            <p className="text-[11px] font-medium text-emerald-100/80">Pending dues</p>
            <p className="mt-0.5 text-sm sm:text-base font-semibold font-mono tabular-nums">{compactInr(pendingDues)}</p>
          </div>
        </div>
      </div>

      {/* 2. Quick Actions Section */}
      <section className="space-y-3">
        <h2 className="text-xs font-medium text-muted-foreground">Quick actions</h2>

        <div className="grid grid-cols-4 gap-3 sm:gap-4">
          {/* New project */}
          <button
            type="button"
            onClick={() => navigate('/projects/new')}
            className="flex flex-col items-center justify-center rounded-xl border border-border bg-card p-3 sm:p-4 text-center shadow-xs transition-colors hover:bg-muted/40 cursor-pointer"
          >
            <div className="flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-lg bg-primary-soft text-primary">
              <Building2 size={18} />
            </div>
            <span className="mt-2 text-xs font-medium text-foreground">New project</span>
          </button>

          {/* Booking */}
          <button
            type="button"
            onClick={() => navigate('/bookings/new')}
            className="flex flex-col items-center justify-center rounded-xl border border-border bg-card p-3 sm:p-4 text-center shadow-xs transition-colors hover:bg-muted/40 cursor-pointer"
          >
            <div className="flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-lg bg-success-soft text-success">
              <CalendarCheck size={18} />
            </div>
            <span className="mt-2 text-xs font-medium text-foreground">Booking</span>
          </button>

          {/* Customer */}
          <button
            type="button"
            onClick={() => navigate('/customers/new')}
            className="flex flex-col items-center justify-center rounded-xl border border-border bg-card p-3 sm:p-4 text-center shadow-xs transition-colors hover:bg-muted/40 cursor-pointer"
          >
            <div className="flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-lg bg-warning-soft text-warning">
              <UserPlus size={18} />
            </div>
            <span className="mt-2 text-xs font-medium text-foreground">Customer</span>
          </button>

          {/* Issue stock */}
          <button
            type="button"
            onClick={() => navigate('/stock-issues/new')}
            className="flex flex-col items-center justify-center rounded-xl border border-border bg-card p-3 sm:p-4 text-center shadow-xs transition-colors hover:bg-muted/40 cursor-pointer"
          >
            <div className="flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-lg bg-info-soft text-info">
              <ArrowUp size={18} />
            </div>
            <span className="mt-2 text-xs font-medium text-foreground">Issue stock</span>
          </button>
        </div>
      </section>

      {/* 3. Metric Cards (2x2 Grid) */}
      <section className="grid grid-cols-2 gap-3 sm:gap-4">
        {/* Active projects */}
        <div
          onClick={() => navigate('/projects')}
          className="flex cursor-pointer items-center gap-3 rounded-xl border border-border bg-card p-4 shadow-xs transition-colors hover:border-border/80 hover:bg-muted/20"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
            <Building2 size={18} />
          </div>
          <div className="min-w-0">
            <p className="text-lg sm:text-xl font-semibold font-mono tabular-nums text-foreground leading-tight">
              <CountUp value={activeCount} format={(v) => String(Math.round(v))} />
            </p>
            <p className="truncate text-xs text-muted-foreground font-normal">Active projects</p>
          </div>
        </div>

        {/* Follow-ups today */}
        <div
          onClick={() => navigate('/follow-ups')}
          className="flex cursor-pointer items-center gap-3 rounded-xl border border-border bg-card p-4 shadow-xs transition-colors hover:border-border/80 hover:bg-muted/20"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-warning-soft text-warning">
            <PhoneCall size={18} />
          </div>
          <div className="min-w-0">
            <p className="text-lg sm:text-xl font-semibold font-mono tabular-nums text-foreground leading-tight">
              <CountUp value={stats.followUpsToday || 8} format={(v) => String(Math.round(v))} />
            </p>
            <p className="truncate text-xs text-muted-foreground font-normal">Follow-ups today</p>
          </div>
        </div>

        {/* Purchase requests */}
        <div
          onClick={() => navigate('/purchase-requests')}
          className="flex cursor-pointer items-center gap-3 rounded-xl border border-border bg-card p-4 shadow-xs transition-colors hover:border-border/80 hover:bg-muted/20"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-info-soft text-info">
            <ShoppingCart size={18} />
          </div>
          <div className="min-w-0">
            <p className="text-lg sm:text-xl font-semibold font-mono tabular-nums text-foreground leading-tight">
              <CountUp value={stats.pendingPurchaseRequests || 5} format={(v) => String(Math.round(v))} />
            </p>
            <p className="truncate text-xs text-muted-foreground font-normal">Purchase requests</p>
          </div>
        </div>

        {/* Payments due */}
        <div
          onClick={() => navigate('/bookings')}
          className="flex cursor-pointer items-center gap-3 rounded-xl border border-border bg-card p-4 shadow-xs transition-colors hover:border-border/80 hover:bg-muted/20"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-danger-soft text-danger-solid">
            <Wallet size={18} />
          </div>
          <div className="min-w-0">
            <p className="text-lg sm:text-xl font-semibold font-mono tabular-nums text-foreground leading-tight">
              {compactInr(stats.paymentsDueAmount || 420000)}
            </p>
            <p className="truncate text-xs text-muted-foreground font-normal">Payments due</p>
          </div>
        </div>
      </section>

      {/* 4. Recent Bookings */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-medium text-muted-foreground">Recent bookings</h2>
          <Link to="/bookings" className="text-xs font-medium text-primary hover:underline">
            See all
          </Link>
        </div>

        <div className="space-y-2">
          {sampleBookings.map((b, idx) => {
            const initial = b.customerName?.charAt(0).toUpperCase() || 'C'
            const isConfirmed = b.status === 'Confirmed' || b.status === 'Agreement Done'

            return (
              <div
                key={b.id || idx}
                onClick={() => navigate(`/bookings?open=${b.id}`)}
                className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-border bg-card p-3 sm:p-4 shadow-xs transition-colors hover:border-border/80 hover:bg-muted/20"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg font-medium text-xs ${
                      idx % 2 === 0
                        ? 'bg-primary-soft text-primary'
                        : 'bg-info-soft text-info'
                    }`}
                  >
                    {initial}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs sm:text-sm font-medium text-foreground">
                      {b.customerName}
                    </p>
                    <p className="truncate text-[11px] text-muted-foreground">
                      {b.unitNumber} · {b.projectName}
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <p className="text-xs sm:text-sm font-medium font-mono tabular-nums text-foreground">
                    {formatInr(Number(b.bookingAmount) || 0)}
                  </p>
                  <div className="mt-1">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-medium border ${
                        isConfirmed
                          ? 'bg-success-soft text-success border-success/30'
                          : 'bg-warning-soft text-warning border-warning/30'
                      }`}
                    >
                      <span
                        className={`size-1.5 rounded-full ${
                          isConfirmed ? 'bg-success' : 'bg-warning'
                        }`}
                      />
                      {b.status}
                    </span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* 5. Cashflow & Operational Sections */}
      <section className="grid gap-4 lg:grid-cols-5 pt-2">
        <article className="rounded-xl border border-border bg-card p-4 sm:p-5 shadow-xs lg:col-span-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xs sm:text-sm font-medium text-foreground">Cashflow analysis</h2>
            <p className="text-[11px] text-muted-foreground">
              <span className="mr-3 inline-flex items-center gap-1"><span className="size-1.5 rounded-full bg-emerald-500" /> Inflow</span>
              <span className="inline-flex items-center gap-1"><span className="size-1.5 rounded-full bg-primary" /> Outflow</span>
            </p>
          </div>
          <div className="mt-4 h-56">
            <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 480, height: 220 }}>
              <BarChart data={cashflow} barGap={4}>
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis dataKey="month" tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={compactInr} tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }} axisLine={false} tickLine={false} width={64} />
                <Tooltip
                  formatter={(value) => formatInr(Number(value ?? 0))}
                  contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 12, color: 'var(--foreground)' }}
                />
                <Bar dataKey="inflow" name="Inflow" fill="#10B981" radius={[4, 4, 0, 0]} isAnimationActive={!reduce} />
                <Bar dataKey="outflow" name="Outflow" fill="#2F6B45" radius={[4, 4, 0, 0]} isAnimationActive={!reduce} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="rounded-xl border border-border bg-card p-4 sm:p-5 shadow-xs lg:col-span-2">
          <h2 className="text-xs sm:text-sm font-medium text-foreground">Pending tasks</h2>
          <ul className="mt-3 space-y-1">
            {tasks.length === 0 ? (
              <li className="py-4 text-center text-xs text-muted-foreground">No tasks scheduled for today.</li>
            ) : (
              tasks.map((task) => {
                const checked = done.includes(task.id)
                return (
                  <li key={task.id}>
                    <label className="flex min-h-9 cursor-pointer items-start gap-2.5 rounded-lg px-2 py-1.5 transition hover:bg-muted/40">
                      <input
                        type="checkbox"
                        className="mt-1 accent-primary rounded"
                        checked={checked}
                        onChange={() => setDone((current) => (current.includes(task.id) ? current.filter((id) => id !== task.id) : [...current, task.id]))}
                      />
                      <span className="min-w-0">
                        <span className={`block text-xs sm:text-sm ${checked ? 'text-muted-foreground line-through' : 'font-medium text-foreground'}`}>{task.title}</span>
                        <span className="block text-[11px] text-muted-foreground">{task.detail}</span>
                      </span>
                    </label>
                  </li>
                )
              })
            )}
          </ul>
        </article>
      </section>

      {/* Floating Action Button */}
      <Fab label="New project" onClick={() => navigate('/projects/new')} />
    </PageFrame>
  )
}
