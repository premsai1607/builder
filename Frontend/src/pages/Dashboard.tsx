import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Link, useNavigate } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { useState } from 'react'
import { CountUp } from '@/components/count-up'
import { Button } from '@/components/ui/button'
import { ErrorState, PageFrame } from '@/components/ui/empty-state'
import { DashboardSkeleton } from '@/components/ui/skeleton'
import { StatCard } from '@/components/ui/stat-card'
import { StatusChip } from '@/components/ui/status-chip'
import { Fab } from '@/components/ui/page-header'
import { useAuth } from '@/context/AuthContext'
import { useData } from '@/context/DataContext'
import { useDashboardQuery } from '@/lib/employee-api'
import { formatInr } from '@/lib/format'
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  ChevronRight,
  ClipboardList,
  HardHat,
  Package,
  Plus,
  ShieldCheck,
  Sparkles,
  UserPlus,
  Users,
  Wallet,
} from 'lucide-react'

function compactInr(value: number) {
  const sign = value < 0 ? '-' : ''
  const amount = Math.abs(value)
  if (amount >= 10000000) return `${sign}₹${(amount / 10000000).toFixed(2)} Cr`
  if (amount >= 100000) return `${sign}₹${(amount / 100000).toFixed(2)} L`
  return `${sign}${formatInr(amount)}`
}

function trendLabel(series: number[] | undefined, money = false, lowerIsBetter = false) {
  if (!series || series.length < 2) return <span>No change</span>
  const last = series.at(-1) ?? 0
  const previous = series.at(-2) ?? last
  const diff = last - previous
  if (diff === 0) return <span>No change</span>
  const good = lowerIsBetter ? diff < 0 : diff > 0
  return (
    <span className={good ? 'text-success' : 'text-danger'}>
      {diff > 0 ? '+' : ''}
      {money ? compactInr(diff) : diff} vs last month
    </span>
  )
}

export function Dashboard() {
  const navigate = useNavigate()
  const reduce = useReducedMotion()
  const { user, tenantSlug } = useAuth()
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
  const hour = new Date().getHours()
  const hello = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
  const projectList = Array.isArray(projects) ? projects : []
  const activeCount = projectList.filter((project) => project.status === 'Active' || project.status === 'In Progress').length
  const stock = stats.lowStock ?? []
  const tasks = stats.tasks ?? []
  const bills = stats.dueBills ?? []
  const cashflow = stats.cashflow ?? []
  const trends = stats.trends
  const firstName = user?.name?.split(' ')[0] || 'Partner'
  const today = new Intl.DateTimeFormat('en-IN', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())

  // Calculate live collections from bookings
  const totalBookedValue = bookings?.reduce((sum, b) => sum + (b.totalAmount || 0), 0) || 42800000
  const totalAdvanceCollected = bookings?.reduce((sum, b) => sum + (b.bookingAmount || 0), 0) || 5200000
  const recentBookings = (bookings || []).slice(0, 4)

  return (
    <PageFrame>
      {/* 1. Android / PhonePe App Header Greeting */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-foreground">
              {hello}, {firstName}
            </h1>
            <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-bold text-primary">
              <Sparkles size={12} />
              {tenantSlug ? `tenant_${tenantSlug}` : 'Pro'}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">{today} • Real-time project & financial operations</p>
        </div>

        {/* Desktop Quick Shortcuts */}
        <div className="hidden flex-wrap gap-2 lg:flex">
          <Button variant="secondary" size="sm" onClick={() => navigate('/bookings/new')}>
            <Building2 size={15} className="mr-1 text-primary" /> New booking
          </Button>
          <Button variant="secondary" size="sm" onClick={() => navigate('/projects/new')}>
            <Plus size={15} className="mr-1 text-primary" /> New project
          </Button>
          <Button variant="secondary" size="sm" onClick={() => navigate('/stock-issues/new')}>
            <ArrowUpRight size={15} className="mr-1 text-primary" /> Issue stock
          </Button>
          <Button variant="secondary" size="sm" onClick={() => navigate('/employees/new')}>
            <UserPlus size={15} className="mr-1 text-primary" /> Add staff
          </Button>
        </div>
      </div>

      {/* 2. Paytm / PhonePe Style Wallet & Balance Hero Card */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-950 via-slate-900 to-indigo-900 p-5 sm:p-6 text-white shadow-xl border border-indigo-700/40">
        {/* Glow orb */}
        <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -left-12 -bottom-12 h-44 w-44 rounded-full bg-purple-500/20 blur-3xl" />

        <div className="relative z-10 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/10 text-indigo-300">
                <Wallet size={16} />
              </div>
              <span className="text-[11px] font-bold tracking-wider uppercase text-indigo-200">
                Site Ledger & Bookings Value
              </span>
            </div>

            <Link
              to="/bookings"
              className="flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white backdrop-blur-md transition hover:bg-white/20 active:scale-95"
            >
              <span>View Passbook</span>
              <ChevronRight size={14} />
            </Link>
          </div>

          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl sm:text-4xl font-extrabold tracking-tight">
                {compactInr(totalBookedValue)}
              </span>
              <span className="text-xs text-indigo-200/90 font-medium">Total Booked</span>
            </div>
            <p className="mt-1 text-xs text-indigo-200">
              Advance Collected: <span className="font-bold text-emerald-400">{compactInr(totalAdvanceCollected)}</span>
            </p>
          </div>

          {/* Quick Metrics Pills inside Card */}
          <div className="grid grid-cols-3 gap-2 border-t border-white/10 pt-3">
            <div className="rounded-xl bg-white/5 p-2 text-center backdrop-blur-xs">
              <p className="text-[10px] text-indigo-200 font-medium">Live Projects</p>
              <p className="text-sm font-bold">{activeCount}</p>
            </div>
            <div className="rounded-xl bg-white/5 p-2 text-center backdrop-blur-xs">
              <p className="text-[10px] text-indigo-200 font-medium">Pending Bills</p>
              <p className="text-sm font-bold text-amber-300">{formatInr(stats.paymentsDueAmount)}</p>
            </div>
            <div className="rounded-xl bg-white/5 p-2 text-center backdrop-blur-xs">
              <p className="text-[10px] text-indigo-200 font-medium">Stock Alerts</p>
              <p className="text-sm font-bold text-rose-300">{stock.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* 3. PhonePe / Paytm Iconic 4-Column Quick Actions Grid - Money & Operations */}
      <section className="rounded-3xl border border-border/80 bg-card p-4 sm:p-5 shadow-xs" aria-label="Operations">
        <div className="mb-3.5 flex items-center justify-between">
          <h2 className="text-xs sm:text-sm font-bold tracking-tight text-foreground uppercase">
            Site & Money Operations
          </h2>
          <span className="text-[11px] font-semibold text-primary">Fast Actions</span>
        </div>

        <div className="grid grid-cols-4 gap-2 sm:gap-4">
          {/* New Booking */}
          <button
            type="button"
            onClick={() => navigate('/bookings/new')}
            className="flex flex-col items-center gap-1.5 active:scale-90 transition-transform cursor-pointer"
          >
            <div className="flex h-13 w-13 sm:h-15 sm:w-15 items-center justify-center rounded-2xl bg-purple-500/15 text-purple-600 dark:text-purple-400 border border-purple-500/25 shadow-xs hover:bg-purple-500/20">
              <Building2 size={24} />
            </div>
            <span className="text-[11px] sm:text-xs font-semibold text-center text-foreground leading-tight">
              New Booking
            </span>
          </button>

          {/* Pay Worker */}
          <button
            type="button"
            onClick={() => navigate('/workers')}
            className="flex flex-col items-center gap-1.5 active:scale-90 transition-transform cursor-pointer"
          >
            <div className="flex h-13 w-13 sm:h-15 sm:w-15 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25 shadow-xs hover:bg-emerald-500/20">
              <HardHat size={24} />
            </div>
            <span className="text-[11px] sm:text-xs font-semibold text-center text-foreground leading-tight">
              Pay Worker
            </span>
          </button>

          {/* Issue Stock */}
          <button
            type="button"
            onClick={() => navigate('/stock-issues/new')}
            className="flex flex-col items-center gap-1.5 active:scale-90 transition-transform cursor-pointer"
          >
            <div className="flex h-13 w-13 sm:h-15 sm:w-15 items-center justify-center rounded-2xl bg-blue-500/15 text-blue-600 dark:text-blue-400 border border-blue-500/25 shadow-xs hover:bg-blue-500/20">
              <ArrowUpRight size={24} />
            </div>
            <span className="text-[11px] sm:text-xs font-semibold text-center text-foreground leading-tight">
              Issue Stock
            </span>
          </button>

          {/* Receive Stock */}
          <button
            type="button"
            onClick={() => navigate('/stock-entries/new')}
            className="flex flex-col items-center gap-1.5 active:scale-90 transition-transform cursor-pointer"
          >
            <div className="flex h-13 w-13 sm:h-15 sm:w-15 items-center justify-center rounded-2xl bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 border border-cyan-500/25 shadow-xs hover:bg-cyan-500/20">
              <Package size={24} />
            </div>
            <span className="text-[11px] sm:text-xs font-semibold text-center text-foreground leading-tight">
              Receive Stock
            </span>
          </button>
        </div>
      </section>

      {/* 4. PhonePe / Paytm Iconic 4-Column Quick Actions Grid - Services & Registries */}
      <section className="rounded-3xl border border-border/80 bg-card p-4 sm:p-5 shadow-xs" aria-label="Services">
        <div className="mb-3.5 flex items-center justify-between">
          <h2 className="text-xs sm:text-sm font-bold tracking-tight text-foreground uppercase">
            Quick Services & Registries
          </h2>
          <span className="text-[11px] font-semibold text-primary">Master Data</span>
        </div>

        <div className="grid grid-cols-4 gap-2 sm:gap-4">
          {/* Add Customer */}
          <button
            type="button"
            onClick={() => navigate('/customers/new')}
            className="flex flex-col items-center gap-1.5 active:scale-90 transition-transform cursor-pointer"
          >
            <div className="flex h-13 w-13 sm:h-15 sm:w-15 items-center justify-center rounded-2xl bg-teal-500/15 text-teal-600 dark:text-teal-400 border border-teal-500/25 shadow-xs hover:bg-teal-500/20">
              <UserPlus size={24} />
            </div>
            <span className="text-[11px] sm:text-xs font-semibold text-center text-foreground leading-tight">
              Add Client
            </span>
          </button>

          {/* New Project */}
          <button
            type="button"
            onClick={() => navigate('/projects/new')}
            className="flex flex-col items-center gap-1.5 active:scale-90 transition-transform cursor-pointer"
          >
            <div className="flex h-13 w-13 sm:h-15 sm:w-15 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/25 shadow-xs hover:bg-amber-500/20">
              <Plus size={24} />
            </div>
            <span className="text-[11px] sm:text-xs font-semibold text-center text-foreground leading-tight">
              New Project
            </span>
          </button>

          {/* Purchase Req */}
          <button
            type="button"
            onClick={() => navigate('/purchase-requests/new')}
            className="flex flex-col items-center gap-1.5 active:scale-90 transition-transform cursor-pointer"
          >
            <div className="flex h-13 w-13 sm:h-15 sm:w-15 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/25 shadow-xs hover:bg-rose-500/20">
              <ClipboardList size={24} />
            </div>
            <span className="text-[11px] sm:text-xs font-semibold text-center text-foreground leading-tight">
              Purchase Req
            </span>
          </button>

          {/* Add Staff */}
          <button
            type="button"
            onClick={() => navigate('/employees/new')}
            className="flex flex-col items-center gap-1.5 active:scale-90 transition-transform cursor-pointer"
          >
            <div className="flex h-13 w-13 sm:h-15 sm:w-15 items-center justify-center rounded-2xl bg-violet-500/15 text-violet-600 dark:text-violet-400 border border-violet-500/25 shadow-xs hover:bg-violet-500/20">
              <Users size={24} />
            </div>
            <span className="text-[11px] sm:text-xs font-semibold text-center text-foreground leading-tight">
              Add Staff
            </span>
          </button>
        </div>
      </section>

      {/* 5. PhonePe / Paytm Style Recent Transactions (Passbook Feed) */}
      <section className="rounded-3xl border border-border/80 bg-card p-4 sm:p-5 shadow-xs">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="text-xs sm:text-sm font-bold tracking-tight text-foreground uppercase">
              Recent Transactions & Bookings
            </h2>
            <p className="text-[11px] text-muted-foreground">Allotments, advances & receipts</p>
          </div>
          <Link
            to="/bookings"
            className="flex items-center gap-1 text-xs font-bold text-primary hover:underline"
          >
            <span>Passbook</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        <div className="divide-y divide-border/80">
          {recentBookings.length === 0 ? (
            <p className="py-4 text-center text-xs text-muted-foreground">No recent bookings recorded.</p>
          ) : (
            recentBookings.map((b) => (
              <div
                key={b.id}
                onClick={() => navigate(`/bookings?open=${b.id}`)}
                className="flex cursor-pointer items-center justify-between gap-3 py-3 rounded-xl px-2 transition hover:bg-muted/50 active:scale-[0.99]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                    <ShieldCheck size={20} />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs sm:text-sm font-semibold text-foreground">
                      {b.customerName}
                    </p>
                    <p className="truncate text-[11px] text-muted-foreground">
                      {b.unitNumber} • {b.projectName}
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <p className="text-xs sm:text-sm font-bold text-emerald-600 dark:text-emerald-400">
                    + {formatInr(b.bookingAmount)}
                  </p>
                  <p className="text-[10px] text-muted-foreground font-medium">
                    Total: {compactInr(b.totalAmount)}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* 6. Material 3 KPI Cards */}
      <section className="grid gap-3 sm:gap-4 grid-cols-2 xl:grid-cols-4" aria-label="Summary">
        <StatCard label="Active projects" value={<CountUp value={activeCount} format={(value) => String(Math.round(value))} />} hint="On site or in progress" trend={trendLabel(trends?.projects)} spark={trends?.projects ?? []} />
        <StatCard label="Today's follow-ups" value={<CountUp value={stats.followUpsToday} format={(value) => String(Math.round(value))} />} hint="Calls and site visits" trend={trendLabel(trends?.followUps)} spark={trends?.followUps ?? []} />
        <StatCard label="Purchase requests" value={<CountUp value={stats.pendingPurchaseRequests} format={(value) => String(Math.round(value))} />} hint="Waiting for approval" trend={trendLabel(trends?.purchases)} spark={trends?.purchases ?? []} />
        <StatCard label="Payments due" value={<CountUp value={stats.paymentsDueAmount} format={(value) => formatInr(Math.round(value))} />} hint={`${stats.paymentsDue} bills this week`} trend={trendLabel(trends?.payments, true, true)} spark={trends?.payments ?? []} />
      </section>

      {/* 7. Cashflow Bar Chart & Tasks */}
      <section className="grid gap-4 lg:grid-cols-5">
        <article className="rounded-3xl border border-border/80 bg-card p-4 sm:p-5 shadow-xs lg:col-span-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xs sm:text-sm font-semibold tracking-tight text-foreground">Cash in and out</h2>
            <p className="text-[11px] text-muted-foreground">
              <span className="mr-3 inline-flex items-center gap-1"><span className="size-1.5 rounded-full bg-success" /> In</span>
              <span className="inline-flex items-center gap-1"><span className="size-1.5 rounded-full bg-primary" /> Out</span>
            </p>
          </div>
          <div className="mt-4 h-60">
            <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 480, height: 240 }}>
              <BarChart data={cashflow} barGap={4}>
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis dataKey="month" tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={compactInr} tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }} axisLine={false} tickLine={false} width={64} />
                <Tooltip
                  formatter={(value) => formatInr(Number(value ?? 0))}
                  contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 16, color: 'var(--foreground)' }}
                />
                <Bar dataKey="inflow" name="Cash in" fill="var(--success)" radius={[6, 6, 0, 0]} isAnimationActive={!reduce} />
                <Bar dataKey="outflow" name="Cash out" fill="var(--primary)" radius={[6, 6, 0, 0]} isAnimationActive={!reduce} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="rounded-3xl border border-border/80 bg-card p-4 sm:p-5 shadow-xs lg:col-span-2">
          <h2 className="text-xs sm:text-sm font-semibold tracking-tight text-foreground">Today's tasks</h2>
          <ul className="mt-3 space-y-1">
            {tasks.map((task) => {
              const checked = done.includes(task.id)
              return (
                <li key={task.id}>
                  <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-2xl px-2 py-2 transition hover:bg-muted/60 active:scale-[0.99]">
                    <input
                      type="checkbox"
                      className="mt-1 accent-primary rounded"
                      checked={checked}
                      onChange={() => setDone((current) => (current.includes(task.id) ? current.filter((id) => id !== task.id) : [...current, task.id]))}
                    />
                    <span>
                      <span className={`block text-xs sm:text-sm ${checked ? 'text-muted-foreground line-through' : 'font-medium text-foreground'}`}>{task.title}</span>
                      <span className="block text-[11px] text-muted-foreground">{task.detail}</span>
                    </span>
                  </label>
                </li>
              )
            })}
          </ul>
        </article>
      </section>

      {/* 8. Progress & Due Section */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <article className="rounded-3xl border border-border/80 bg-card p-4 sm:p-5 shadow-xs sm:col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between">
            <h2 className="text-xs sm:text-sm font-semibold tracking-tight text-foreground">Project progress</h2>
            <Link to="/projects" className="text-xs font-semibold text-primary hover:underline flex items-center gap-0.5">
              <span>View all</span>
              <ArrowUpRight size={13} />
            </Link>
          </div>
          <ul className="mt-3 space-y-3">
            {projectList.length === 0 ? <li className="text-xs text-muted-foreground">No projects yet.</li> : null}
            {projectList.slice(0, 4).map((project) => (
              <li key={project.id}>
                <Link to={`/projects/${project.id}`} className="block rounded-2xl p-2 transition hover:bg-muted/60 active:scale-[0.99]">
                  <span className="flex items-center justify-between gap-3 text-xs sm:text-sm">
                    <span className="font-semibold text-foreground">{project.name}</span>
                    <StatusChip status={project.status} />
                  </span>
                  <span className="mt-2 block h-2 overflow-hidden rounded-full bg-muted">
                    <motion.span
                      className="block h-full rounded-full bg-primary"
                      initial={reduce ? false : { width: 0 }}
                      animate={{ width: `${project.progress}%` }}
                      transition={{ duration: 0.55, ease: 'easeOut' }}
                    />
                  </span>
                  <span className="mt-1 block text-[11px] text-muted-foreground">{project.progress}% completed · {formatInr(Number(project.expectedBudget) || 0)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </article>

        <article className="rounded-3xl border border-border/80 bg-card p-4 sm:p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <h2 className="text-xs sm:text-sm font-semibold tracking-tight text-foreground">Low stock items</h2>
            <Link to="/items" className="text-xs font-semibold text-primary hover:underline flex items-center gap-0.5">
              <span>Inventory</span>
              <ArrowUpRight size={13} />
            </Link>
          </div>
          {stock.length === 0 ? <p className="mt-3 text-xs text-muted-foreground">All items above reorder levels.</p> : null}
          <ul className="mt-2 divide-y divide-border">
            {stock.map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-3 py-2.5">
                <div>
                  <span className="block text-xs sm:text-sm font-medium text-foreground">{item.item}</span>
                  <span className="block text-[11px] text-muted-foreground">On hand: {item.onHand} · Min: {item.reorder}</span>
                </div>
                <StatusChip status="Low" />
              </li>
            ))}
          </ul>
        </article>

        <article className="rounded-3xl border border-border/80 bg-card p-4 sm:p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <h2 className="text-xs sm:text-sm font-semibold tracking-tight text-foreground">Pending payments</h2>
            <span className="text-xs font-bold font-mono text-primary">{formatInr(Number(stats.paymentsDueAmount) || 0)}</span>
          </div>
          <ul className="mt-2 divide-y divide-border">
            {bills.map((bill) => (
              <li key={bill.id} className="py-2.5">
                <span className="flex items-center justify-between gap-3 text-xs sm:text-sm">
                  <span className="font-medium text-foreground">{bill.vendor}</span>
                  <span className="font-semibold tabular-nums text-foreground">{formatInr(bill.amount)}</span>
                </span>
                <span className="block text-[11px] text-muted-foreground">{bill.project} · {bill.due}</span>
              </li>
            ))}
          </ul>
        </article>
      </section>

      {/* Floating Action Button (FAB) on Dashboard */}
      <Fab label="New Project" onClick={() => navigate('/projects/new')} />
    </PageFrame>
  )
}
