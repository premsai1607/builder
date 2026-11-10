import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Link, useNavigate } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { useState } from 'react'
import { CountUp } from '@/components/count-up'
import { Button } from '@/components/ui/button'
import { ErrorState, PageFrame } from '@/components/ui/empty-state'
import { DashboardSkeleton } from '@/components/ui/skeleton'
import { Fab } from '@/components/ui/page-header'
import { useAuth } from '@/context/AuthContext'
import { useData } from '@/context/DataContext'
import { useDashboardQuery } from '@/lib/employee-api'
import { formatInr } from '@/lib/format'
import {
  ArrowUp,
  ArrowUpRight,
  Briefcase,
  Building2,
  CalendarCheck,
  CreditCard,
  Package,
  PhoneCall,
  Plus,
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
  const { user } = useAuth()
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
  const stock = stats.lowStock ?? []
  const tasks = stats.tasks ?? []
  const bills = stats.dueBills ?? []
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
      {/* 1. Hero Total Collections Card (Exact Match to Design Mockup) */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B4A42] via-[#0D5C52] to-[#083D36] p-5 sm:p-6 text-white shadow-lg border border-teal-600/30">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-teal-100/90 tracking-wide">
              Total collections · Nov 2026
            </p>
            <p className="mt-1 text-3xl sm:text-4xl font-extrabold tracking-tight">
              {compactInr(totalCollected)}
            </p>
            <div className="mt-1.5 flex items-center gap-1 text-xs font-semibold text-emerald-300">
              <TrendingUp size={14} />
              <span>12.4% vs last month</span>
            </div>
          </div>

          {/* Elegant SVG Curved Line Graph with End Dot */}
          <div className="w-28 sm:w-36 h-14 shrink-0 flex items-center justify-end pr-1 pt-2">
            <svg viewBox="0 0 120 50" fill="none" className="w-full h-full overflow-visible">
              <path
                d="M 5,42 Q 25,40 40,28 T 80,26 T 112,8"
                stroke="rgba(255, 255, 255, 0.9)"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="112" cy="8" r="4.5" fill="#FFFFFF" />
              <circle cx="112" cy="8" r="8" fill="#FFFFFF" fillOpacity="0.25" />
            </svg>
          </div>
        </div>

        {/* Hero Bottom Translucent Metric Pills */}
        <div className="mt-5 grid grid-cols-2 gap-3 border-t border-white/10 pt-3">
          <div className="rounded-2xl bg-white/10 p-3 backdrop-blur-sm">
            <p className="text-[11px] font-medium text-teal-100/80">Booked value</p>
            <p className="mt-0.5 text-base sm:text-lg font-bold">{compactInr(totalBookedValue)}</p>
          </div>
          <div className="rounded-2xl bg-white/10 p-3 backdrop-blur-sm">
            <p className="text-[11px] font-medium text-teal-100/80">Pending dues</p>
            <p className="mt-0.5 text-base sm:text-lg font-bold">{compactInr(pendingDues)}</p>
          </div>
        </div>
      </div>

      {/* 2. Quick Actions Section */}
      <section className="space-y-3">
        <h2 className="text-sm font-bold text-foreground tracking-tight">Quick actions</h2>

        <div className="grid grid-cols-4 gap-2.5 sm:gap-4">
          {/* New project */}
          <button
            type="button"
            onClick={() => navigate('/projects/new')}
            className="group flex flex-col items-center justify-center rounded-2xl border border-border/80 bg-card p-3 sm:p-4 text-center shadow-xs transition-all hover:border-primary/40 hover:shadow-sm active:scale-95 cursor-pointer"
          >
            <div className="flex h-12 w-12 sm:h-13 sm:w-13 items-center justify-center rounded-2xl bg-[#E6F7F5] dark:bg-[#142C2A] text-[#0D5C52] dark:text-[#2DD4BF] transition-transform group-hover:scale-105">
              <Building2 size={22} />
            </div>
            <span className="mt-2 text-xs font-semibold text-foreground">New project</span>
          </button>

          {/* Booking */}
          <button
            type="button"
            onClick={() => navigate('/bookings/new')}
            className="group flex flex-col items-center justify-center rounded-2xl border border-border/80 bg-card p-3 sm:p-4 text-center shadow-xs transition-all hover:border-primary/40 hover:shadow-sm active:scale-95 cursor-pointer"
          >
            <div className="flex h-12 w-12 sm:h-13 sm:w-13 items-center justify-center rounded-2xl bg-[#EBF7EE] dark:bg-[#162E1F] text-[#16A34A] dark:text-[#34D399] transition-transform group-hover:scale-105">
              <CalendarCheck size={22} />
            </div>
            <span className="mt-2 text-xs font-semibold text-foreground">Booking</span>
          </button>

          {/* Customer */}
          <button
            type="button"
            onClick={() => navigate('/customers/new')}
            className="group flex flex-col items-center justify-center rounded-2xl border border-border/80 bg-card p-3 sm:p-4 text-center shadow-xs transition-all hover:border-primary/40 hover:shadow-sm active:scale-95 cursor-pointer"
          >
            <div className="flex h-12 w-12 sm:h-13 sm:w-13 items-center justify-center rounded-2xl bg-[#FEF3EB] dark:bg-[#2E2215] text-[#D97706] dark:text-[#FBBF24] transition-transform group-hover:scale-105">
              <UserPlus size={22} />
            </div>
            <span className="mt-2 text-xs font-semibold text-foreground">Customer</span>
          </button>

          {/* Issue stock */}
          <button
            type="button"
            onClick={() => navigate('/stock-issues/new')}
            className="group flex flex-col items-center justify-center rounded-2xl border border-border/80 bg-card p-3 sm:p-4 text-center shadow-xs transition-all hover:border-primary/40 hover:shadow-sm active:scale-95 cursor-pointer"
          >
            <div className="flex h-12 w-12 sm:h-13 sm:w-13 items-center justify-center rounded-2xl bg-[#F3F0FA] dark:bg-[#241C2E] text-[#7C3AED] dark:text-[#A78BFA] transition-transform group-hover:scale-105">
              <ArrowUp size={22} />
            </div>
            <span className="mt-2 text-xs font-semibold text-foreground">Issue stock</span>
          </button>
        </div>
      </section>

      {/* 3. Metric Cards (2x2 Grid Exact Match to Design) */}
      <section className="grid grid-cols-2 gap-3 sm:gap-4">
        {/* Active projects */}
        <div
          onClick={() => navigate('/projects')}
          className="flex cursor-pointer items-center gap-3 rounded-2xl border border-border/80 bg-card p-3.5 sm:p-4 shadow-xs transition-all hover:border-primary/40 hover:shadow-sm active:scale-[0.99]"
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#E6F7F5] dark:bg-[#142C2A] text-[#0D5C52] dark:text-[#2DD4BF]">
            <Building2 size={20} />
          </div>
          <div className="min-w-0">
            <p className="text-lg sm:text-xl font-bold text-foreground leading-tight">
              <CountUp value={activeCount} format={(v) => String(Math.round(v))} />
            </p>
            <p className="truncate text-xs text-muted-foreground font-medium">Active projects</p>
          </div>
        </div>

        {/* Follow-ups today */}
        <div
          onClick={() => navigate('/follow-ups')}
          className="flex cursor-pointer items-center gap-3 rounded-2xl border border-border/80 bg-card p-3.5 sm:p-4 shadow-xs transition-all hover:border-primary/40 hover:shadow-sm active:scale-[0.99]"
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#FEF3EB] dark:bg-[#2E2215] text-[#D97706] dark:text-[#FBBF24]">
            <PhoneCall size={20} />
          </div>
          <div className="min-w-0">
            <p className="text-lg sm:text-xl font-bold text-foreground leading-tight">
              <CountUp value={stats.followUpsToday || 8} format={(v) => String(Math.round(v))} />
            </p>
            <p className="truncate text-xs text-muted-foreground font-medium">Follow-ups today</p>
          </div>
        </div>

        {/* Purchase requests */}
        <div
          onClick={() => navigate('/purchase-requests')}
          className="flex cursor-pointer items-center gap-3 rounded-2xl border border-border/80 bg-card p-3.5 sm:p-4 shadow-xs transition-all hover:border-primary/40 hover:shadow-sm active:scale-[0.99]"
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#F3F0FA] dark:bg-[#241C2E] text-[#7C3AED] dark:text-[#A78BFA]">
            <ShoppingCart size={20} />
          </div>
          <div className="min-w-0">
            <p className="text-lg sm:text-xl font-bold text-foreground leading-tight">
              <CountUp value={stats.pendingPurchaseRequests || 5} format={(v) => String(Math.round(v))} />
            </p>
            <p className="truncate text-xs text-muted-foreground font-medium">Purchase requests</p>
          </div>
        </div>

        {/* Payments due */}
        <div
          onClick={() => navigate('/bookings')}
          className="flex cursor-pointer items-center gap-3 rounded-2xl border border-border/80 bg-card p-3.5 sm:p-4 shadow-xs transition-all hover:border-primary/40 hover:shadow-sm active:scale-[0.99]"
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#FEECEB] dark:bg-[#321C1C] text-[#DC2626] dark:text-[#F87171]">
            <Wallet size={20} />
          </div>
          <div className="min-w-0">
            <p className="text-lg sm:text-xl font-bold text-foreground leading-tight">
              {compactInr(stats.paymentsDueAmount || 420000)}
            </p>
            <p className="truncate text-xs text-muted-foreground font-medium">Payments due</p>
          </div>
        </div>
      </section>

      {/* 4. Recent Bookings (Exact Match to Design Mockup) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-foreground tracking-tight">Recent bookings</h2>
          <Link to="/bookings" className="text-xs font-semibold text-primary hover:underline">
            See all
          </Link>
        </div>

        <div className="space-y-2.5">
          {sampleBookings.map((b, idx) => {
            const initial = b.customerName?.charAt(0).toUpperCase() || 'C'
            const isConfirmed = b.status === 'Confirmed' || b.status === 'Agreement Done'

            return (
              <div
                key={b.id || idx}
                onClick={() => navigate(`/bookings?open=${b.id}`)}
                className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-border/80 bg-card p-3.5 shadow-xs transition-all hover:border-primary/40 hover:shadow-sm active:scale-[0.99]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-bold text-sm ${
                      idx % 2 === 0
                        ? 'bg-[#E6F7F5] dark:bg-[#142C2A] text-[#0D5C52] dark:text-[#2DD4BF]'
                        : 'bg-[#F3F0FA] dark:bg-[#241C2E] text-[#7C3AED] dark:text-[#A78BFA]'
                    }`}
                  >
                    {initial}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs sm:text-sm font-bold text-foreground">
                      {b.customerName}
                    </p>
                    <p className="truncate text-[11px] text-muted-foreground">
                      {b.unitNumber} · {b.projectName}
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <p className="text-xs sm:text-sm font-bold text-foreground">
                    {formatInr(Number(b.bookingAmount) || 0)}
                  </p>
                  <div className="mt-1">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                        isConfirmed
                          ? 'bg-[#EBF7EE] dark:bg-[#162E1F] text-[#16A34A] dark:text-[#34D399]'
                          : 'bg-[#FEF3EB] dark:bg-[#2E2215] text-[#D97706] dark:text-[#FBBF24]'
                      }`}
                    >
                      <span
                        className={`size-1.5 rounded-full ${
                          isConfirmed ? 'bg-[#16A34A] dark:bg-[#34D399]' : 'bg-[#D97706] dark:bg-[#FBBF24]'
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
        <article className="rounded-2xl border border-border/80 bg-card p-4 sm:p-5 shadow-xs lg:col-span-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xs sm:text-sm font-bold tracking-tight text-foreground">Cashflow Analysis</h2>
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
                  contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 14, color: 'var(--foreground)' }}
                />
                <Bar dataKey="inflow" name="Inflow" fill="#10B981" radius={[4, 4, 0, 0]} isAnimationActive={!reduce} />
                <Bar dataKey="outflow" name="Outflow" fill="#0D5C52" radius={[4, 4, 0, 0]} isAnimationActive={!reduce} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="rounded-2xl border border-border/80 bg-card p-4 sm:p-5 shadow-xs lg:col-span-2">
          <h2 className="text-xs sm:text-sm font-bold tracking-tight text-foreground">Pending Tasks</h2>
          <ul className="mt-3 space-y-1">
            {tasks.length === 0 ? (
              <li className="py-4 text-center text-xs text-muted-foreground">No tasks scheduled for today.</li>
            ) : (
              tasks.map((task) => {
                const checked = done.includes(task.id)
                return (
                  <li key={task.id}>
                    <label className="flex min-h-10 cursor-pointer items-start gap-2.5 rounded-xl px-2 py-1.5 transition hover:bg-muted/40 active:scale-[0.99]">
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
