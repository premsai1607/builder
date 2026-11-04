import {
  Building2,
  CreditCard,
  Home,
  IndianRupee,
  LayoutGrid,
  List,
  Plus,
  ShieldCheck,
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
import { formatDate, formatInr, formatPhone } from '@/lib/format'
import { cn } from '@/lib/utils'

const pageSize = 6

export function Bookings() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const { bookings, projects, deleteBooking } = useData()

  const [mode, setMode] = useState<'grid' | 'list'>('grid')
  const [search, setSearch] = useState('')
  const [projectFilter, setProjectFilter] = useState('all')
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
    const totalCount = bookings.length
    const confirmed = bookings.filter((b) => b.status === 'Confirmed' || b.status === 'Agreement Done').length
    const tokenPaid = bookings.filter((b) => b.status === 'Token Paid').length
    const totalBookedValue = bookings
      .filter((b) => b.status !== 'Cancelled')
      .reduce((sum, b) => sum + (b.totalAmount || 0), 0)
    const totalCollected = bookings
      .filter((b) => b.status !== 'Cancelled')
      .reduce((sum, b) => sum + (b.bookingAmount || 0), 0)

    return { totalCount, confirmed, tokenPaid, totalBookedValue, totalCollected }
  }, [bookings])

  // Filtered rows
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return bookings.filter((b) => {
      if (projectFilter !== 'all' && b.projectId !== projectFilter) return false
      if (statusFilter !== 'all' && b.status !== statusFilter) return false
      if (!q) return true
      return (
        b.bookingCode.toLowerCase().includes(q) ||
        b.customerName.toLowerCase().includes(q) ||
        b.projectName.toLowerCase().includes(q) ||
        b.unitNumber.toLowerCase().includes(q) ||
        b.customerPhone.includes(q) ||
        b.notes.toLowerCase().includes(q)
      )
    })
  }, [bookings, search, projectFilter, statusFilter])

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const rows = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  const selected = bookings.find((b) => b.id === selectedId) ?? null
  const pendingDelete = bookings.find((b) => b.id === deleteId) ?? null
  const activeFilters = Boolean(search || projectFilter !== 'all' || statusFilter !== 'all')

  function handleDelete() {
    if (!deleteId) return
    deleteBooking(deleteId)
    toast.success('Booking deleted')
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
        title="Property Bookings"
        description="Manage customer unit allotments, price agreements, token receipts, and booking contracts."
      >
        <Button onClick={() => navigate('/bookings/new')}>
          <Plus size={16} className="mr-1.5" />
          New booking
        </Button>
      </PageHeader>

      {/* Metrics Banner */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl sm:rounded-3xl border border-border/80 bg-card p-4 shadow-xs">
          <p className="text-[11px] font-bold tracking-wider text-muted-foreground uppercase">Total Bookings</p>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-xl sm:text-2xl font-extrabold text-foreground">{stats.totalCount}</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Home className="size-5" />
            </div>
          </div>
        </div>

        <div className="rounded-2xl sm:rounded-3xl border border-border/80 bg-card p-4 shadow-xs">
          <p className="text-[11px] font-bold tracking-wider text-success uppercase">Confirmed Units</p>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-xl sm:text-2xl font-extrabold text-success">{stats.confirmed}</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-success/10 text-success">
              <ShieldCheck className="size-5" />
            </div>
          </div>
        </div>

        <div className="rounded-2xl sm:rounded-3xl border border-border/80 bg-card p-4 shadow-xs">
          <p className="text-[11px] font-bold tracking-wider text-primary uppercase">Total Booked Value</p>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-lg sm:text-xl font-extrabold text-primary">{formatInr(stats.totalBookedValue)}</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <IndianRupee className="size-5" />
            </div>
          </div>
        </div>

        <div className="rounded-2xl sm:rounded-3xl border border-border/80 bg-card p-4 shadow-xs">
          <p className="text-[11px] font-bold tracking-wider text-emerald-600 dark:text-emerald-400 uppercase">Advance Collected</p>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-lg sm:text-xl font-extrabold text-emerald-600 dark:text-emerald-400">{formatInr(stats.totalCollected)}</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <CreditCard className="size-5" />
            </div>
          </div>
        </div>
      </div>

      {/* Filters and Search Bar */}
      <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_200px_180px_auto]">
        <Input
          label="Search"
          name="search"
          placeholder="Customer, unit, project, or booking ID..."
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
          label="Status"
          value={statusFilter}
          options={[
            { value: 'all', label: 'All statuses' },
            { value: 'Token Paid', label: 'Token Paid' },
            { value: 'Confirmed', label: 'Confirmed' },
            { value: 'Agreement Done', label: 'Agreement Done' },
            { value: 'Cancelled', label: 'Cancelled' },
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

      {/* Bookings Content */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No property bookings found"
          description={
            activeFilters
              ? 'No bookings match current filters. Try resetting search.'
              : 'No unit bookings have been logged yet.'
          }
          actionLabel={activeFilters ? 'Clear filters' : 'New booking'}
          onAction={() => {
            if (activeFilters) {
              setSearch('')
              setProjectFilter('all')
              setStatusFilter('all')
              return
            }
            navigate('/bookings/new')
          }}
        />
      ) : mode === 'grid' ? (
        /* Grid Mode */
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {rows.map((booking) => {
              const balance = Math.max(0, booking.totalAmount - booking.bookingAmount)

              return (
                <div
                  key={booking.id}
                  className="group relative flex flex-col justify-between rounded-xl border border-border bg-card p-5 shadow-xs transition-all hover:border-primary/40 hover:shadow-md"
                >
                  <div>
                    {/* Top row */}
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="font-mono text-xs font-semibold text-muted-foreground">
                          {booking.bookingCode}
                        </span>
                        <h3
                          className="font-bold text-base text-foreground hover:text-primary transition-colors cursor-pointer"
                          onClick={() => setSelectedId(booking.id)}
                        >
                          {booking.unitNumber}
                        </h3>
                        <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                          <Building2 size={13} className="shrink-0" />
                          <span className="truncate">{booking.projectName}</span>
                        </p>
                      </div>

                      <RowMenu
                        label={`Actions for ${booking.bookingCode}`}
                        items={[
                          { label: 'View details', onSelect: () => setSelectedId(booking.id) },
                          { label: 'Edit booking', onSelect: () => navigate(`/bookings/${booking.id}`) },
                          { label: 'Delete booking', onSelect: () => setDeleteId(booking.id), destructive: true },
                        ]}
                      />
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <StatusChip status={booking.status} />
                      <span className="text-xs text-muted-foreground">
                        {booking.areaSqft} sq ft @ ₹{booking.ratePerSqft}/sqft
                      </span>
                    </div>

                    {/* Customer Info */}
                    <div className="mt-4 rounded-lg bg-muted/40 p-3 text-xs space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Allotted To:</span>
                        <span className="font-semibold text-foreground">{booking.customerName}</span>
                      </div>
                      {booking.customerPhone ? (
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground">Phone:</span>
                          <a
                            href={`tel:${booking.customerPhone}`}
                            className="font-medium text-primary hover:underline"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {formatPhone(booking.customerPhone)}
                          </a>
                        </div>
                      ) : null}
                    </div>

                    {/* Financial Summary */}
                    <div className="mt-3 grid grid-cols-2 gap-2 border-t border-border pt-3 text-xs">
                      <div>
                        <span className="text-muted-foreground">Total Value:</span>
                        <p className="text-sm font-bold text-foreground">{formatInr(booking.totalAmount)}</p>
                      </div>
                      <div>
                        <span className="text-success font-medium">Advance Paid:</span>
                        <p className="text-sm font-bold text-success">{formatInr(booking.bookingAmount)}</p>
                      </div>
                    </div>
                  </div>

                  {/* Card Footer */}
                  <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-xs">
                    <span className="text-muted-foreground">
                      Balance: <strong className="text-primary-dark">{formatInr(balance)}</strong>
                    </span>
                    <button
                      type="button"
                      className="font-medium text-primary hover:underline cursor-pointer"
                      onClick={() => setSelectedId(booking.id)}
                    >
                      View details →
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
                {filtered.length} bookings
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
                    <th className="px-4 py-3">Booking ID</th>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Project & Unit</th>
                    <th className="px-4 py-3">Area & Rate</th>
                    <th className="px-4 py-3">Total Value</th>
                    <th className="px-4 py-3">Token Paid</th>
                    <th className="px-4 py-3">Balance</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {rows.map((booking) => {
                    const balance = Math.max(0, booking.totalAmount - booking.bookingAmount)

                    return (
                      <tr
                        key={booking.id}
                        className="cursor-pointer transition-colors hover:bg-muted/40"
                        onClick={() => setSelectedId(booking.id)}
                      >
                        <td className="px-4 py-3.5 font-mono text-xs font-semibold text-muted-foreground">
                          {booking.bookingCode}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="font-semibold text-foreground">{booking.customerName}</div>
                          <div className="text-xs text-muted-foreground">{formatPhone(booking.customerPhone)}</div>
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="font-medium text-foreground">{booking.unitNumber}</div>
                          <div className="text-xs text-muted-foreground">{booking.projectName}</div>
                        </td>
                        <td className="px-4 py-3.5 text-xs">
                          <div>{booking.areaSqft} sq ft</div>
                          <div className="text-muted-foreground">@ ₹{booking.ratePerSqft}/sqft</div>
                        </td>
                        <td className="px-4 py-3.5 font-bold text-foreground">
                          {formatInr(booking.totalAmount)}
                        </td>
                        <td className="px-4 py-3.5 font-semibold text-success">
                          {formatInr(booking.bookingAmount)}
                        </td>
                        <td className="px-4 py-3.5 font-semibold text-primary-dark">
                          {formatInr(balance)}
                        </td>
                        <td className="px-4 py-3.5">
                          <StatusChip status={booking.status} />
                        </td>
                        <td className="px-4 py-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                          <RowMenu
                            label={`Actions for ${booking.bookingCode}`}
                            items={[
                              { label: 'View details', onSelect: () => setSelectedId(booking.id) },
                              { label: 'Edit booking', onSelect: () => navigate(`/bookings/${booking.id}`) },
                              { label: 'Delete booking', onSelect: () => setDeleteId(booking.id), destructive: true },
                            ]}
                          />
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Table Pagination */}
          {pageCount > 1 ? (
            <div className="flex items-center justify-between pt-2">
              <p className="text-xs text-muted-foreground">
                Showing {(currentPage - 1) * pageSize + 1}–{Math.min(currentPage * pageSize, filtered.length)} of{' '}
                {filtered.length} bookings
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

      {/* Booking Detail Drawer */}
      <DetailDrawer
        open={Boolean(selected)}
        onClose={() => setSelectedId(null)}
        title={selected ? `Booking: ${selected.bookingCode}` : 'Booking Details'}
      >
        {selected ? (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-mono text-xs font-semibold text-muted-foreground">{selected.bookingCode}</p>
                <h3 className="text-lg font-bold text-foreground">{selected.unitNumber}</h3>
                <p className="text-xs text-muted-foreground">{selected.projectName}</p>
              </div>
              <StatusChip status={selected.status} />
            </div>

            {/* Financial Card Breakdown */}
            <div className="rounded-xl border border-border bg-card p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">Total Agreed Cost</span>
                <span className="text-base font-bold text-foreground">{formatInr(selected.totalAmount)}</span>
              </div>
              <div className="flex items-center justify-between border-t border-border pt-2 text-success">
                <span className="text-xs font-medium">Booking Token Paid</span>
                <span className="text-sm font-bold">{formatInr(selected.bookingAmount)}</span>
              </div>
              <div className="flex items-center justify-between border-t border-border pt-2 text-primary-dark">
                <span className="text-xs font-medium">Balance Due</span>
                <span className="text-base font-bold">
                  {formatInr(Math.max(0, selected.totalAmount - selected.bookingAmount))}
                </span>
              </div>
            </div>

            {/* Customer Details */}
            <div>
              <h4 className="mb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                Customer Information
              </h4>
              <DetailRow
                label="Allotted To"
                value={
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-foreground">{selected.customerName}</span>
                    <button
                      type="button"
                      className="text-xs text-primary hover:underline font-medium cursor-pointer"
                      onClick={() => navigate(`/customers?open=${selected.customerId}`)}
                    >
                      View profile →
                    </button>
                  </div>
                }
              />
              <DetailRow
                label="Phone Number"
                value={
                  <a href={`tel:${selected.customerPhone}`} className="text-primary font-medium hover:underline">
                    {formatPhone(selected.customerPhone)}
                  </a>
                }
              />
            </div>

            {/* Property Specification */}
            <div>
              <h4 className="mb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                Property Specifications
              </h4>
              <DetailRow label="Project" value={selected.projectName} />
              <DetailRow label="Unit / Flat / Villa" value={selected.unitNumber} />
              <DetailRow label="Super Built-up Area" value={`${selected.areaSqft} sq ft`} />
              <DetailRow label="Agreed Rate" value={`₹${selected.ratePerSqft} per sq ft`} />
            </div>

            {/* Commercial & Contract Terms */}
            <div>
              <h4 className="mb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                Payment & Schedule Terms
              </h4>
              <DetailRow label="Booking Date" value={formatDate(selected.bookingDate)} />
              <DetailRow label="Payment Mode" value={selected.paymentMode} />
              <DetailRow
                label="Expected Handover"
                value={selected.handoverDate ? formatDate(selected.handoverDate) : 'Not specified'}
              />
              <DetailRow label="Terms / Special Conditions" value={selected.notes || 'None recorded'} />
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-between border-t border-border pt-4">
              <Button variant="danger" onClick={() => setDeleteId(selected.id)}>
                Delete Booking
              </Button>
              <Button
                onClick={() => {
                  setSelectedId(null)
                  navigate(`/bookings/${selected.id}`)
                }}
              >
                Edit Booking
              </Button>
            </div>
          </div>
        ) : null}
      </DetailDrawer>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Delete Property Booking"
        message={`Are you sure you want to delete ${pendingDelete?.bookingCode ?? 'this booking'} for ${pendingDelete?.unitNumber}? This action cannot be undone.`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onClose={() => setDeleteId(null)}
      />

      {/* Mobile Floating Action Button */}
      <Fab label="New booking" onClick={() => navigate('/bookings/new')} />
    </PageFrame>
  )
}
