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
  CalendarCheck,
  Package,
  Plus,
  UserPlus,
  Users,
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
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
  const projectList = Array.isArray(projects) ? projects : []
  const activeCount = projectList.filter((project) => project.status === 'Active' || project.status === 'In Progress').length
  const stock = stats.lowStock ?? []
  const tasks = stats.tasks ?? []
  const bills = stats.dueBills ?? []
  const cashflow = stats.cashflow ?? []
  const trends = stats.trends
  const firstName = user?.name?.split(' ')[0] || 'User'
  const today = new Intl.DateTimeFormat('en-IN', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())

  const recentBookings = Array.isArray(bookings) ? bookings.slice(0, 4) : []

  return (
    <PageFrame>
      {/* Minimalist Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
            {greeting}, {firstName}
          </h1>
          <p className="mt-0.5 text-xs text-muted-foreground">{today}</p>
        </div>

        {/* Quick Action Buttons for Desktop */}
        <div className="hidden flex-wrap items-center gap-2 sm:flex">
          <Button variant="secondary" size="sm" onClick={() => navigate('/projects/new')}>
            <Plus size={15} className="mr-1.5" /> New project
          </Button>
          <Button variant="secondary" size="sm" onClick={() => navigate('/bookings/new')}>
            <CalendarCheck size={15} className="mr-1.5" /> New booking
          </Button>
          <Button variant="secondary" size="sm" onClick={() => navigate('/customers/new')}>
            <UserPlus size={15} className="mr-1.5" /> Add customer
          </Button>
          <Button variant="secondary" size="sm" onClick={() => navigate('/stock-issues/new')}>
            <Package size={15} className="mr-1.5" /> Issue stock
          </Button>
        </div>
      </div>

      {/* Quick Action Chips (Mobile Horizontal Scroll) */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5 sm:hidden">
        <button
          type="button"
          onClick={() => navigate('/projects/new')}
          className="flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-border/80 bg-card px-3.5 text-xs font-medium text-foreground shadow-xs active:scale-95"
        >
          <Building2 size={14} className="text-primary" />
          <span>New project</span>
        </button>
        <button
          type="button"
          onClick={() => navigate('/bookings/new')}
          className="flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-border/80 bg-card px-3.5 text-xs font-medium text-foreground shadow-xs active:scale-95"
        >
          <CalendarCheck size={14} className="text-primary" />
          <span>New booking</span>
        </button>
        <button
          type="button"
          onClick={() => navigate('/customers/new')}
          className="flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-border/80 bg-card px-3.5 text-xs font-medium text-foreground shadow-xs active:scale-95"
        >
          <UserPlus size={14} className="text-primary" />
          <span>Add customer</span>
        </button>
        <button
          type="button"
          onClick={() => navigate('/stock-issues/new')}
          className="flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-border/80 bg-card px-3.5 text-xs font-medium text-foreground shadow-xs active:scale-95"
        >
          <Package size={14} className="text-primary" />
          <span>Issue stock</span>
        </button>
        <button
          type="button"
          onClick={() => navigate('/employees/new')}
          className="flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-border/80 bg-card px-3.5 text-xs font-medium text-foreground shadow-xs active:scale-95"
        >
          <Users size={14} className="text-primary" />
          <span>Add staff</span>
        </button>
      </div>

      {/* Minimalist KPI Overview Cards */}
      <section className="grid gap-3 sm:gap-4 grid-cols-2 xl:grid-cols-4" aria-label="Overview">
        <StatCard
          label="Active projects"
          value={<CountUp value={activeCount} format={(value) => String(Math.round(value))} />}
          hint="On site or in progress"
          trend={trendLabel(trends?.projects)}
          spark={trends?.projects ?? []}
        />
        <StatCard
          label="Follow-ups today"
          value={<CountUp value={stats.followUpsToday} format={(value) => String(Math.round(value))} />}
          hint="Scheduled client calls & visits"
          trend={trendLabel(trends?.followUps)}
          spark={trends?.followUps ?? []}
        />
        <StatCard
          label="Purchase requests"
          value={<CountUp value={stats.pendingPurchaseRequests} format={(value) => String(Math.round(value))} />}
          hint="Pending approval"
          trend={trendLabel(trends?.purchases)}
          spark={trends?.purchases ?? []}
        />
        <StatCard
          label="Payments due"
          value={<CountUp value={stats.paymentsDueAmount} format={(value) => formatInr(Math.round(value))} />}
          hint={`${stats.paymentsDue} bills pending`}
          trend={trendLabel(trends?.payments, true, true)}
          spark={trends?.payments ?? []}
        />
      </section>

      {/* Recent Bookings & Activities */}
      {recentBookings.length > 0 ? (
        <section className="rounded-2xl border border-border/80 bg-card p-4 sm:p-5 shadow-xs">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-xs sm:text-sm font-semibold tracking-tight text-foreground">
                Recent Bookings
              </h2>
              <p className="text-[11px] text-muted-foreground">Latest unit reservations and allotments</p>
            </div>
            <Link
              to="/bookings"
              className="flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              <span>View all</span>
              <ArrowRight size={13} />
            </Link>
          </div>

          <div className="divide-y divide-border/60">
            {recentBookings.map((b) => (
              <div
                key={b.id}
                onClick={() => navigate(`/bookings?open=${b.id}`)}
                className="flex cursor-pointer items-center justify-between gap-3 py-3 rounded-xl px-2 transition hover:bg-muted/40 active:scale-[0.99]"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs sm:text-sm font-medium text-foreground">
                    {b.customerName}
                  </p>
                  <p className="truncate text-[11px] text-muted-foreground">
                    {b.unitNumber} • {b.projectName}
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <p className="text-xs sm:text-sm font-semibold text-foreground">
                    {formatInr(b.bookingAmount)}
                  </p>
                  <div className="mt-0.5">
                    <StatusChip status={b.status} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* Cashflow & Tasks */}
      <section className="grid gap-4 lg:grid-cols-5">
        <article className="rounded-2xl border border-border/80 bg-card p-4 sm:p-5 shadow-xs lg:col-span-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xs sm:text-sm font-semibold tracking-tight text-foreground">Cashflow</h2>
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
                  contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 12, color: 'var(--foreground)' }}
                />
                <Bar dataKey="inflow" name="Cash in" fill="var(--success)" radius={[4, 4, 0, 0]} isAnimationActive={!reduce} />
                <Bar dataKey="outflow" name="Cash out" fill="var(--primary)" radius={[4, 4, 0, 0]} isAnimationActive={!reduce} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="rounded-2xl border border-border/80 bg-card p-4 sm:p-5 shadow-xs lg:col-span-2">
          <h2 className="text-xs sm:text-sm font-semibold tracking-tight text-foreground">Tasks for today</h2>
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

      {/* Projects Progress & Stock Section */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <article className="rounded-2xl border border-border/80 bg-card p-4 sm:p-5 shadow-xs sm:col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between">
            <h2 className="text-xs sm:text-sm font-semibold tracking-tight text-foreground">Project progress</h2>
            <Link to="/projects" className="text-xs font-medium text-primary hover:underline flex items-center gap-0.5">
              <span>View all</span>
              <ArrowUpRight size={13} />
            </Link>
          </div>
          <ul className="mt-3 space-y-3">
            {projectList.length === 0 ? <li className="text-xs text-muted-foreground">No projects yet.</li> : null}
            {projectList.slice(0, 4).map((project) => (
              <li key={project.id}>
                <Link to={`/projects/${project.id}`} className="block rounded-xl p-2 transition hover:bg-muted/40 active:scale-[0.99]">
                  <span className="flex items-center justify-between gap-3 text-xs sm:text-sm">
                    <span className="font-medium text-foreground">{project.name}</span>
                    <StatusChip status={project.status} />
                  </span>
                  <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-muted">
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

        <article className="rounded-2xl border border-border/80 bg-card p-4 sm:p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <h2 className="text-xs sm:text-sm font-semibold tracking-tight text-foreground">Low stock items</h2>
            <Link to="/items" className="text-xs font-medium text-primary hover:underline flex items-center gap-0.5">
              <span>Inventory</span>
              <ArrowUpRight size={13} />
            </Link>
          </div>
          {stock.length === 0 ? <p className="mt-3 text-xs text-muted-foreground">All items above reorder levels.</p> : null}
          <ul className="mt-2 divide-y divide-border/60">
            {stock.map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-3 py-2.5">
                <div>
                  <span className="block text-xs font-medium text-foreground">{item.item}</span>
                  <span className="block text-[11px] text-muted-foreground">On hand: {item.onHand} · Min: {item.reorder}</span>
                </div>
                <StatusChip status="Low" />
              </li>
            ))}
          </ul>
        </article>

        <article className="rounded-2xl border border-border/80 bg-card p-4 sm:p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <h2 className="text-xs sm:text-sm font-semibold tracking-tight text-foreground">Pending payments</h2>
            <span className="text-xs font-semibold font-mono text-primary">{formatInr(Number(stats.paymentsDueAmount) || 0)}</span>
          </div>
          <ul className="mt-2 divide-y divide-border/60">
            {bills.length === 0 ? (
              <li className="py-3 text-center text-xs text-muted-foreground">No pending bills.</li>
            ) : (
              bills.map((bill) => (
                <li key={bill.id} className="py-2.5">
                  <span className="flex items-center justify-between gap-3 text-xs sm:text-sm">
                    <span className="font-medium text-foreground">{bill.vendor}</span>
                    <span className="font-semibold tabular-nums text-foreground">{formatInr(bill.amount)}</span>
                  </span>
                  <span className="block text-[11px] text-muted-foreground">{bill.project} · {bill.due}</span>
                </li>
              ))
            )}
          </ul>
        </article>
      </section>

      {/* Minimalist Floating Action Button */}
      <Fab label="New Project" onClick={() => navigate('/projects/new')} />
    </PageFrame>
  )
}
