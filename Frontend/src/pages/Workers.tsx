import {
  Building2,
  HardHat,
  IndianRupee,
  LayoutGrid,
  List,
  Phone,
  Plus,
  ShieldCheck,
  UserCheck,
  Users,
  Wrench,
} from 'lucide-react'
import { useMemo, useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { DetailDrawer, DetailRow } from '@/components/ui/detail-drawer'
import { EmptyState, PageFrame } from '@/components/ui/empty-state'
import { Input } from '@/components/ui/input'
import { Fab, PageHeader } from '@/components/ui/page-header'
import { RowMenu } from '@/components/ui/row-menu'
import { Select } from '@/components/ui/select'
import { StatusChip } from '@/components/ui/status-chip'
import { useData } from '@/context/DataContext'
import { formatDate, formatInr, formatPhone, maskAadhaar } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { WorkerTrade } from '@/types'

const pageSize = 6

const tradeBadges: Record<WorkerTrade, string> = {
  Mason: 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20',
  Carpenter: 'bg-orange-500/10 text-orange-700 dark:text-orange-400 border-orange-500/20',
  'Bar Bender': 'bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20',
  Painter: 'bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/20',
  Electrician: 'bg-yellow-500/10 text-yellow-700 dark:text-yellow-400 border-yellow-500/20',
  Plumber: 'bg-cyan-500/10 text-cyan-700 dark:text-cyan-400 border-cyan-500/20',
  'Tile Layer': 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20',
  Welder: 'bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20',
  'General Helper': 'bg-slate-500/10 text-slate-700 dark:text-slate-400 border-slate-500/20',
}

export function Workers() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const { workers, projects, deleteWorker } = useData()

  const [mode, setMode] = useState<'grid' | 'list'>('grid')
  const [search, setSearch] = useState('')
  const [projectFilter, setProjectFilter] = useState('all')
  const [tradeFilter, setTradeFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  useEffect(() => {
    const open = params.get('open')
    if (open) {
      setSelectedId(open)
      const next = new URLSearchParams(params)
      next.delete('open')
      setParams(next, { replace: true })
    }
  }, [params, setParams])

  // Overview metrics
  const stats = useMemo(() => {
    const total = workers.length
    const active = workers.filter((w) => w.status === 'Active').length
    const onLeave = workers.filter((w) => w.status === 'On Leave').length
    const totalWages = workers.reduce((sum, w) => sum + (w.dailyWage || 0), 0)
    const avgWage = total > 0 ? Math.round(totalWages / total) : 0
    return { total, active, onLeave, avgWage }
  }, [workers])

  // Unique trades
  const tradeOptions = useMemo(() => {
    const allTrades = Array.from(new Set(workers.map((w) => w.trade))).sort()
    return [{ value: 'all', label: 'All trades' }, ...allTrades.map((t) => ({ value: t, label: t }))]
  }, [workers])

  // Filtered list
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return workers.filter((w) => {
      if (projectFilter !== 'all' && w.projectId !== projectFilter) return false
      if (tradeFilter !== 'all' && w.trade !== tradeFilter) return false
      if (statusFilter !== 'all' && w.status !== statusFilter) return false
      if (!q) return true
      return (
        w.name.toLowerCase().includes(q) ||
        w.workerCode.toLowerCase().includes(q) ||
        w.phone.includes(q) ||
        w.trade.toLowerCase().includes(q) ||
        w.projectName.toLowerCase().includes(q) ||
        w.address.toLowerCase().includes(q)
      )
    })
  }, [workers, search, projectFilter, tradeFilter, statusFilter])

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const rows = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  const selected = workers.find((w) => w.id === selectedId) ?? null
  const pendingDelete = workers.find((w) => w.id === deleteId) ?? null
  const activeFilters = Boolean(search || projectFilter !== 'all' || tradeFilter !== 'all' || statusFilter !== 'all')

  function handleDelete() {
    if (!deleteId) return
    deleteWorker(deleteId)
    toast.success('Worker removed from registry')
    setDeleteId(null)
    if (selectedId === deleteId) setSelectedId(null)
  }

  const projectOptions = useMemo(
    () => [{ value: 'all', label: 'All projects' }, ...projects.map((p) => ({ value: p.id, label: p.name }))],
    [projects],
  )

  return (
    <PageFrame>
      <PageHeader
        title="Site Workers"
        description="Daily wage labor, skilled tradesmen, site assignments, and safety ID compliance."
      >
        <Button onClick={() => navigate('/workers/new')}>
          <Plus size={16} className="mr-1.5" />
          Add worker
        </Button>
      </PageHeader>

      {/* Metrics Banner */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl sm:rounded-3xl border border-border/80 bg-card p-4 shadow-xs">
          <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Total Workers</p>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold text-foreground">{stats.total}</span>
            <Users className="size-5 text-muted-foreground" />
          </div>
        </div>

        <div className="rounded-2xl sm:rounded-3xl border border-border/80 bg-card p-4 shadow-xs">
          <p className="text-xs font-medium tracking-wide text-success uppercase">Active On Site</p>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold text-success">{stats.active}</span>
            <UserCheck className="size-5 text-success" />
          </div>
        </div>

        <div className="rounded-2xl sm:rounded-3xl border border-border/80 bg-card p-4 shadow-xs">
          <p className="text-xs font-medium tracking-wide text-warning uppercase">On Leave</p>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold text-warning">{stats.onLeave}</span>
            <HardHat className="size-5 text-warning" />
          </div>
        </div>

        <div className="rounded-2xl sm:rounded-3xl border border-border/80 bg-card p-4 shadow-xs">
          <p className="text-xs font-medium tracking-wide text-primary-dark uppercase">Avg Daily Wage</p>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-xl font-bold text-primary-dark">₹{stats.avgWage} <span className="text-xs font-normal text-muted-foreground">/day</span></span>
            <IndianRupee className="size-5 text-primary" />
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_180px_180px_180px_auto]">
        <Input
          label="Search"
          name="search"
          placeholder="Name, trade, code, or phone..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            setPage(1)
          }}
        />

        <Select
          label="Project"
          value={projectFilter}
          options={projectOptions}
          onChange={(v) => {
            setProjectFilter(v)
            setPage(1)
          }}
        />

        <Select
          label="Trade / Skill"
          value={tradeFilter}
          options={tradeOptions}
          onChange={(v) => {
            setTradeFilter(v)
            setPage(1)
          }}
        />

        <Select
          label="Status"
          value={statusFilter}
          options={[
            { value: 'all', label: 'All statuses' },
            { value: 'Active', label: 'Active' },
            { value: 'On Leave', label: 'On Leave' },
            { value: 'Inactive', label: 'Inactive' },
          ]}
          onChange={(v) => {
            setStatusFilter(v)
            setPage(1)
          }}
        />

        <div className="flex items-end gap-2">
          <button
            type="button"
            aria-pressed={mode === 'grid'}
            aria-label="Grid view"
            className={cn(
              'flex h-12 w-12 items-center justify-center rounded-lg border transition-colors',
              mode === 'grid'
                ? 'border-primary bg-primary-soft text-primary-dark font-medium'
                : 'border-border bg-card text-muted-foreground hover:bg-muted',
            )}
            onClick={() => setMode('grid')}
          >
            <LayoutGrid size={18} />
          </button>
          <button
            type="button"
            aria-pressed={mode === 'list'}
            aria-label="List view"
            className={cn(
              'flex h-12 w-12 items-center justify-center rounded-lg border transition-colors',
              mode === 'list'
                ? 'border-primary bg-primary-soft text-primary-dark font-medium'
                : 'border-border bg-card text-muted-foreground hover:bg-muted',
            )}
            onClick={() => setMode('list')}
          >
            <List size={18} />
          </button>
        </div>
      </div>

      {/* Workers Content */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No workers found"
          description={
            activeFilters
              ? 'No workers match the selected filters. Try clearing your search.'
              : 'No site workers registered yet.'
          }
          actionLabel={activeFilters ? 'Clear filters' : 'Add worker'}
          onAction={() => {
            if (activeFilters) {
              setSearch('')
              setProjectFilter('all')
              setTradeFilter('all')
              setStatusFilter('all')
              return
            }
            navigate('/workers/new')
          }}
        />
      ) : mode === 'grid' ? (
        /* Grid Mode */
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {rows.map((worker) => {
              return (
                <div
                  key={worker.id}
                  className="group relative flex flex-col justify-between rounded-2xl sm:rounded-3xl border border-border/80 bg-card p-4 sm:p-5 shadow-xs transition-all hover:border-primary/40 hover:shadow-md"
                >
                  <div>
                    {/* Card Top Row */}
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="font-mono text-xs font-semibold text-muted-foreground">
                          {worker.workerCode}
                        </span>
                        <h3
                          className="font-bold text-base text-foreground hover:text-primary transition-colors cursor-pointer"
                          onClick={() => setSelectedId(worker.id)}
                        >
                          {worker.name}
                        </h3>
                        <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                          <Building2 size={13} className="shrink-0" />
                          <span className="truncate">{worker.projectName || 'Unassigned'}</span>
                        </p>
                      </div>

                      <RowMenu
                        label={`Actions for ${worker.name}`}
                        items={[
                          { label: 'View details', onSelect: () => setSelectedId(worker.id) },
                          { label: 'Edit worker', onSelect: () => navigate(`/workers/${worker.id}`) },
                          { label: 'Delete worker', onSelect: () => setDeleteId(worker.id), destructive: true },
                        ]}
                      />
                    </div>

                    <div className="mt-3 flex items-center gap-2">
                      <span
                        className={cn(
                          'inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium',
                          tradeBadges[worker.trade] ?? 'bg-muted text-muted-foreground',
                        )}
                      >
                        <Wrench size={12} />
                        {worker.trade}
                      </span>
                      <StatusChip status={worker.status} />
                    </div>

                    {/* Wage & Contact Details */}
                    <div className="mt-4 rounded-lg bg-muted/40 p-3 text-xs space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Daily Wage:</span>
                        <span className="font-bold text-foreground">{formatInr(worker.dailyWage)} / day</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Mobile:</span>
                        <a
                          href={`tel:${worker.phone}`}
                          className="font-medium text-primary hover:underline"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {formatPhone(worker.phone)}
                        </a>
                      </div>
                      {worker.aadhaar ? (
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground">Aadhaar:</span>
                          <span className="font-mono text-muted-foreground">{maskAadhaar(worker.aadhaar)}</span>
                        </div>
                      ) : null}
                    </div>

                    {worker.emergencyContact ? (
                      <div className="mt-3 text-xs text-muted-foreground flex items-center gap-1.5 truncate">
                        <ShieldCheck size={13} className="text-primary shrink-0" />
                        <span className="truncate">Emergency: {worker.emergencyContact}</span>
                      </div>
                    ) : null}
                  </div>

                  {/* Card Footer */}
                  <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-xs">
                    <span className="text-muted-foreground">Joined {formatDate(worker.joiningDate)}</span>
                    <button
                      type="button"
                      className="font-medium text-primary hover:underline cursor-pointer"
                      onClick={() => setSelectedId(worker.id)}
                    >
                      View profile →
                    </button>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Pagination */}
          {pageCount > 1 ? (
            <div className="flex items-center justify-between pt-2">
              <p className="text-xs text-muted-foreground">
                Showing {(currentPage - 1) * pageSize + 1}–{Math.min(currentPage * pageSize, filtered.length)} of{' '}
                {filtered.length} workers
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  disabled={currentPage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <span className="px-2 text-xs font-medium text-muted-foreground">
                  Page {currentPage} of {pageCount}
                </span>
                <Button
                  variant="secondary"
                  disabled={currentPage >= pageCount}
                  onClick={() => setPage((p) => Math.min(pageCount, p + 1))}
                >
                  Next
                </Button>
              </div>
            </div>
          ) : null}
        </div>
      ) : (
        /* Table View */
        <div className="space-y-4">
          <div className="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-muted/50 text-xs font-medium text-muted-foreground uppercase">
                  <tr>
                    <th className="px-4 py-3">ID</th>
                    <th className="px-4 py-3">Worker Name</th>
                    <th className="px-4 py-3">Trade / Craft</th>
                    <th className="px-4 py-3">Daily Wage</th>
                    <th className="px-4 py-3">Assigned Site</th>
                    <th className="px-4 py-3">Aadhaar</th>
                    <th className="px-4 py-3">Emergency Contact</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {rows.map((worker) => (
                    <tr
                      key={worker.id}
                      className="cursor-pointer transition-colors hover:bg-muted/40"
                      onClick={() => setSelectedId(worker.id)}
                    >
                      <td className="px-4 py-3.5 font-mono text-xs font-semibold text-muted-foreground">
                        {worker.workerCode}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-foreground">{worker.name}</div>
                        <div className="text-xs text-muted-foreground">{formatPhone(worker.phone)}</div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={cn(
                            'inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium',
                            tradeBadges[worker.trade] ?? 'bg-muted text-muted-foreground',
                          )}
                        >
                          {worker.trade}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 font-bold text-foreground">
                        {formatInr(worker.dailyWage)} <span className="text-xs font-normal text-muted-foreground">/day</span>
                      </td>
                      <td className="px-4 py-3.5 text-xs font-medium">
                        {worker.projectName || 'Unassigned'}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-muted-foreground">
                        {worker.aadhaar ? maskAadhaar(worker.aadhaar) : '—'}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-muted-foreground">
                        <div>{worker.emergencyContact || '—'}</div>
                        <div>{worker.emergencyPhone ? formatPhone(worker.emergencyPhone) : ''}</div>
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusChip status={worker.status} />
                      </td>
                      <td className="px-4 py-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                        <RowMenu
                          label={`Actions for ${worker.name}`}
                          items={[
                            { label: 'View details', onSelect: () => setSelectedId(worker.id) },
                            { label: 'Edit worker', onSelect: () => navigate(`/workers/${worker.id}`) },
                            { label: 'Delete worker', onSelect: () => setDeleteId(worker.id), destructive: true },
                          ]}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Table Pagination */}
          {pageCount > 1 ? (
            <div className="flex items-center justify-between pt-2">
              <p className="text-xs text-muted-foreground">
                Showing {(currentPage - 1) * pageSize + 1}–{Math.min(currentPage * pageSize, filtered.length)} of{' '}
                {filtered.length} workers
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  disabled={currentPage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <span className="px-2 text-xs font-medium text-muted-foreground">
                  Page {currentPage} of {pageCount}
                </span>
                <Button
                  variant="secondary"
                  disabled={currentPage >= pageCount}
                  onClick={() => setPage((p) => Math.min(pageCount, p + 1))}
                >
                  Next
                </Button>
              </div>
            </div>
          ) : null}
        </div>
      )}

      {/* Worker Detail Drawer */}
      <DetailDrawer
        open={Boolean(selected)}
        onClose={() => setSelectedId(null)}
        title={selected ? selected.name : 'Worker Details'}
      >
        {selected ? (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-mono text-xs font-semibold text-muted-foreground">{selected.workerCode}</p>
                <h3 className="text-lg font-bold text-foreground">{selected.name}</h3>
                <span
                  className={cn(
                    'inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium mt-1',
                    tradeBadges[selected.trade] ?? 'bg-muted text-muted-foreground',
                  )}
                >
                  <Wrench size={12} />
                  {selected.trade}
                </span>
              </div>
              <StatusChip status={selected.status} />
            </div>

            {/* Compensation & Contact */}
            <div className="rounded-xl border border-border bg-card p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">Daily Wage Rate</span>
                <span className="text-base font-bold text-foreground">{formatInr(selected.dailyWage)} / day</span>
              </div>
              <div className="flex items-center justify-between border-t border-border pt-2">
                <span className="text-xs font-medium text-muted-foreground">Mobile Phone</span>
                <a
                  href={`tel:${selected.phone}`}
                  className="flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
                >
                  <Phone size={14} />
                  {formatPhone(selected.phone)}
                </a>
              </div>
            </div>

            {/* Site Allotment */}
            <div>
              <h4 className="mb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                Site & Craft Specifications
              </h4>
              <DetailRow label="Assigned Project" value={selected.projectName || 'Unassigned'} />
              <DetailRow label="Trade / Specialization" value={selected.trade} />
              <DetailRow label="Date of Registration" value={formatDate(selected.joiningDate)} />
            </div>

            {/* Safety & Identification */}
            <div>
              <h4 className="mb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                Safety & Compliance Identification
              </h4>
              <DetailRow
                label="Aadhaar Card No."
                value={selected.aadhaar ? maskAadhaar(selected.aadhaar) : 'Not provided'}
              />
              <DetailRow label="Emergency Contact" value={selected.emergencyContact || '—'} />
              {selected.emergencyPhone ? (
                <DetailRow
                  label="Emergency Phone"
                  value={
                    <a href={`tel:${selected.emergencyPhone}`} className="text-primary hover:underline">
                      {formatPhone(selected.emergencyPhone)}
                    </a>
                  }
                />
              ) : null}
              <DetailRow label="Native Address / Hometown" value={selected.address || '—'} />
            </div>

            {/* Actions inside drawer */}
            <div className="flex items-center justify-between border-t border-border pt-4">
              <Button variant="danger" onClick={() => setDeleteId(selected.id)}>
                Delete Worker
              </Button>
              <Button
                onClick={() => {
                  setSelectedId(null)
                  navigate(`/workers/${selected.id}`)
                }}
              >
                Edit Details
              </Button>
            </div>
          </div>
        ) : null}
      </DetailDrawer>

      {/* Delete Confirmation Modal */}
      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Remove Worker"
        message={`Are you sure you want to remove ${pendingDelete?.name ?? 'this worker'} (${pendingDelete?.workerCode}) from site registry?`}
        confirmLabel="Remove"
        onConfirm={handleDelete}
        onClose={() => setDeleteId(null)}
      />

      {/* Mobile Floating Action Button */}
      <Fab label="Add worker" onClick={() => navigate('/workers/new')} />
    </PageFrame>
  )
}
