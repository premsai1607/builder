import {
  Building2,
  CheckCircle2,
  Clock,
  LayoutGrid,
  List,
  Mail,
  MapPin,
  Phone,
  Plus,
  Share2,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react'
import { useMemo, useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { DetailDrawer, DetailRow } from '@/components/ui/detail-drawer'
import { EmptyState, PageFrame } from '@/components/ui/empty-state'
import { DateField, Input, TextArea } from '@/components/ui/input'
import { Modal } from '@/components/ui/modal'
import { Fab, PageHeader } from '@/components/ui/page-header'
import { RowMenu } from '@/components/ui/row-menu'
import { Select } from '@/components/ui/select'
import { StatusChip } from '@/components/ui/status-chip'
import { useData } from '@/context/DataContext'
import { formatDate, formatPhone } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { Customer, FollowUpType } from '@/types'
import { useAuth } from '@/context/AuthContext'
import { tenantApi } from '@/services/tenantApi'
import { AddCustomerModal } from '@/components/modals/AddCustomerModal'

const pageSize = 6

export function Customers() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const { isTenantUser, tenantSlug, tenantToken } = useAuth()
  const { customers, deleteCustomer, followUps, addFollowUp, completeFollowUp } = useData()

  const [mode, setMode] = useState<'grid' | 'list'>('grid')
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<string>('all')
  const [city, setCity] = useState<string>('all')
  const [page, setPage] = useState(1)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)

  // Tenant state
  const [tenantCustomers, setTenantCustomers] = useState<Customer[]>([])
  const [tenantLoading, setTenantLoading] = useState(false)

  const loadTenantCustomers = async () => {
    if (!tenantSlug || !tenantToken) return
    setTenantLoading(true)
    try {
      const data = await tenantApi.listCustomers(tenantSlug, tenantToken)
      const mapped: Customer[] = data.map((c) => ({
        id: c.id || '',
        customerCode: (c.id || 'CUST').slice(0, 8).toUpperCase(),
        name: c.name,
        email: c.email,
        phone: c.phone,
        address: c.address,
        city: c.city,
        referredBy: c.referredBy,
        referredPhone: c.referredPhone,
        additionalNotes: c.additionalNotes || '',
        status: (c.status as any) || 'Active',
        createdAt: c.createdAt || new Date().toISOString()
      }))
      setTenantCustomers(mapped)
    } catch (err: any) {
      toast.error(err.message || 'Failed to load customers from company database')
    } finally {
      setTenantLoading(false)
    }
  }

  useEffect(() => {
    if (isTenantUser) {
      loadTenantCustomers()
    }
  }, [isTenantUser, tenantSlug, tenantToken])

  useEffect(() => {
    if (params.get('new') === '1') {
      setIsAddModalOpen(true)
      const next = new URLSearchParams(params)
      next.delete('new')
      setParams(next, { replace: true })
    }
  }, [params, setParams])

  const activeCustomers = isTenantUser ? tenantCustomers : customers

  // Drawer follow-up modal state
  const [flwModalOpen, setFlwModalOpen] = useState(false)
  const [flwDate, setFlwDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [flwTime, setFlwTime] = useState('11:00 AM')
  const [flwType, setFlwType] = useState<FollowUpType>('Call')
  const [flwDiscussion, setFlwDiscussion] = useState('')
  const [flwNextAction, setFlwNextAction] = useState('')

  // Listen to ?open= query param
  useEffect(() => {
    const open = params.get('open')
    if (open) {
      setSelectedId(open)
      const next = new URLSearchParams(params)
      next.delete('open')
      setParams(next, { replace: true })
    }
  }, [params, setParams])

  // Extract unique cities
  const cities = useMemo(() => {
    const list = Array.from(
      new Set(activeCustomers.map((c) => c.city.trim()).filter(Boolean)),
    ).sort()
    return [{ value: 'all', label: 'All cities' }, ...list.map((c) => ({ value: c, label: c }))]
  }, [activeCustomers])

  // Overview stats
  const stats = useMemo(() => {
    const total = activeCustomers.length
    const leads = activeCustomers.filter((c) => c.status === 'Lead').length
    const prospects = activeCustomers.filter((c) => c.status === 'Prospect').length
    const active = activeCustomers.filter((c) => c.status === 'Active').length
    return { total, leads, prospects, active }
  }, [activeCustomers])

  // Filtered customer list
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return activeCustomers.filter((c) => {
      if (status !== 'all' && c.status !== status) return false
      if (city !== 'all' && c.city.toLowerCase() !== city.toLowerCase()) return false
      if (!q) return true
      return (
        c.name.toLowerCase().includes(q) ||
        c.customerCode.toLowerCase().includes(q) ||
        c.phone.includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q) ||
        c.referredBy.toLowerCase().includes(q) ||
        c.additionalNotes.toLowerCase().includes(q)
      )
    })
  }, [activeCustomers, search, status, city])

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const rows = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  const selected = activeCustomers.find((c) => c.id === selectedId) ?? null
  const pendingDelete = activeCustomers.find((c) => c.id === deleteId) ?? null
  const filtersActive = Boolean(search || status !== 'all' || city !== 'all')

  async function handleDelete() {
    if (!deleteId) return
    if (isTenantUser && tenantSlug && tenantToken) {
      try {
        await tenantApi.deleteCustomer(tenantSlug, tenantToken, deleteId)
        toast.success('Customer deleted from company database')
        loadTenantCustomers()
      } catch (err: any) {
        toast.error(err.message || 'Failed to delete customer')
      }
    } else {
      deleteCustomer(deleteId)
      toast.success('Customer deleted')
    }
    setDeleteId(null)
    if (selectedId === deleteId) {
      setSelectedId(null)
    }
  }

  return (
    <PageFrame>
      <PageHeader
        title="Customers"
        description={
          isTenantUser
            ? `Client database stored in company database (${tenantSlug})`
            : "Client database, leads, referral sources, and contact records."
        }
      >
        <Button onClick={() => setIsAddModalOpen(true)}>+ Add customer</Button>
      </PageHeader>

      {/* Metric Cards Banner */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-border bg-card p-4 shadow-xs">
          <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Total Customers</p>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold text-foreground">{stats.total}</span>
            <Users className="size-5 text-muted-foreground" />
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-4 shadow-xs">
          <p className="text-xs font-medium tracking-wide text-primary-dark uppercase">Leads</p>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold text-primary-dark">{stats.leads}</span>
            <UserPlus className="size-5 text-primary" />
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-4 shadow-xs">
          <p className="text-xs font-medium tracking-wide text-info uppercase">Prospects</p>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold text-info">{stats.prospects}</span>
            <Building2 className="size-5 text-info" />
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-4 shadow-xs">
          <p className="text-xs font-medium tracking-wide text-success uppercase">Active Clients</p>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold text-success">{stats.active}</span>
            <UserCheck className="size-5 text-success" />
          </div>
        </div>
      </div>

      {/* Filter and Search Controls */}
      <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_180px_180px_auto]">
        <Input
          label="Search"
          name="search"
          placeholder="Name, phone, email, city, or referral"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            setPage(1)
          }}
        />

        <Select
          label="Status"
          value={status}
          options={[
            { value: 'all', label: 'All statuses' },
            { value: 'Lead', label: 'Lead' },
            { value: 'Prospect', label: 'Prospect' },
            { value: 'Active', label: 'Active' },
            { value: 'Inactive', label: 'Inactive' },
          ]}
          onChange={(v) => {
            setStatus(v)
            setPage(1)
          }}
        />

        <Select
          label="City"
          value={city}
          options={cities}
          onChange={(v) => {
            setCity(v)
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

      {/* Content Rendering */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No customers found"
          description={
            isTenantUser
              ? `No customers registered in ${tenantSlug} database yet.`
              : "Try clearing search or filter parameters, or create a new customer record."
          }
          actionLabel={filtersActive ? 'Clear filters' : 'Add customer'}
          onAction={() => {
            if (filtersActive) {
              setSearch('')
              setStatus('all')
              setCity('all')
              return
            }
            setIsAddModalOpen(true)
          }}
        />
      ) : mode === 'grid' ? (
        /* Grid Cards View */
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {rows.map((customer) => {
              const initials = customer.name
                .split(' ')
                .map((n) => n[0])
                .slice(0, 2)
                .join('')
                .toUpperCase()

              return (
                <div
                  key={customer.id}
                  className="group relative flex flex-col justify-between rounded-xl border border-border bg-card p-5 shadow-xs transition-all hover:border-primary/40 hover:shadow-md"
                >
                  <div>
                    {/* Card Top Row */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="flex size-11 items-center justify-center rounded-xl bg-primary-soft text-sm font-bold text-primary-dark">
                          {initials}
                        </div>
                        <div>
                          <button
                            type="button"
                            className="text-left font-semibold text-foreground hover:text-primary transition-colors cursor-pointer"
                            onClick={() => setSelectedId(customer.id)}
                          >
                            {customer.name}
                          </button>
                          <p className="text-xs font-mono text-muted-foreground">{customer.customerCode}</p>
                        </div>
                      </div>

                      <RowMenu
                        label={`Actions for ${customer.name}`}
                        items={[
                          { label: 'View details', onSelect: () => setSelectedId(customer.id) },
                          { label: 'Edit customer', onSelect: () => navigate(`/customers/${customer.id}`) },
                          { label: 'Delete customer', onSelect: () => setDeleteId(customer.id), destructive: true },
                        ]}
                      />
                    </div>

                    <div className="mt-3">
                      <StatusChip status={customer.status} />
                    </div>

                    {/* Contact & Location Info */}
                    <div className="mt-4 space-y-2 text-xs text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <Phone size={14} className="shrink-0 text-foreground/70" />
                        <a
                          href={`tel:${customer.phone}`}
                          className="hover:text-primary hover:underline"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {formatPhone(customer.phone)}
                        </a>
                      </div>

                      {customer.email ? (
                        <div className="flex items-center gap-2">
                          <Mail size={14} className="shrink-0 text-foreground/70" />
                          <a
                            href={`mailto:${customer.email}`}
                            className="truncate hover:text-primary hover:underline"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {customer.email}
                          </a>
                        </div>
                      ) : null}

                      <div className="flex items-center gap-2">
                        <MapPin size={14} className="shrink-0 text-foreground/70" />
                        <span className="truncate">{customer.city}</span>
                      </div>

                      {customer.referredBy ? (
                        <div className="flex items-center gap-2 pt-1 border-t border-border/60">
                          <Share2 size={13} className="shrink-0 text-primary" />
                          <span className="truncate text-foreground/80">Ref: {customer.referredBy}</span>
                        </div>
                      ) : null}

                      {(() => {
                        const nextFlw = followUps
                          .filter((f) => f.customerId === customer.id && (f.status === 'Scheduled' || f.status === 'Overdue'))
                          .sort((a, b) => a.date.localeCompare(b.date))[0]
                        if (!nextFlw) return null
                        const isOverdue = nextFlw.status === 'Overdue' || nextFlw.date < new Date().toISOString().slice(0, 10)
                        return (
                          <div className={cn('flex items-center gap-1.5 pt-1.5 border-t border-border/60 text-xs font-medium', isOverdue ? 'text-danger' : 'text-primary-dark')}>
                            <Clock size={12} className="shrink-0" />
                            <span className="truncate">Next: {formatDate(nextFlw.date)} • {nextFlw.type}</span>
                          </div>
                        )
                      })()}
                    </div>
                  </div>

                  {/* Card Footer Quick Actions */}
                  <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
                    <span className="text-[11px] text-muted-foreground">
                      Added {formatDate(customer.createdAt)}
                    </span>
                    <button
                      type="button"
                      className="text-xs font-medium text-primary hover:underline"
                      onClick={() => setSelectedId(customer.id)}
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
                {filtered.length} customers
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
                    <th className="px-4 py-3">Code</th>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Mobile & Email</th>
                    <th className="px-4 py-3">City</th>
                    <th className="px-4 py-3">Next Follow-up</th>
                    <th className="px-4 py-3">Referred By</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {rows.map((customer) => {
                    const nextFlw = followUps
                      .filter((f) => f.customerId === customer.id && (f.status === 'Scheduled' || f.status === 'Overdue'))
                      .sort((a, b) => a.date.localeCompare(b.date))[0]
                    const isOverdue = nextFlw && (nextFlw.status === 'Overdue' || nextFlw.date < new Date().toISOString().slice(0, 10))

                    return (
                      <tr
                        key={customer.id}
                        className="cursor-pointer transition-colors hover:bg-muted/40"
                        onClick={() => setSelectedId(customer.id)}
                      >
                        <td className="px-4 py-3.5 font-mono text-xs font-medium text-muted-foreground">
                          {customer.customerCode}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="font-semibold text-foreground">{customer.name}</div>
                          <div className="text-xs text-muted-foreground line-clamp-1">{customer.address}</div>
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="font-medium">{formatPhone(customer.phone)}</div>
                          <div className="text-xs text-muted-foreground">{customer.email || '—'}</div>
                        </td>
                        <td className="px-4 py-3.5 font-medium">{customer.city}</td>
                        <td className="px-4 py-3.5 text-xs">
                          {nextFlw ? (
                            <div>
                              <span className={cn('font-semibold', isOverdue ? 'text-danger' : 'text-foreground')}>
                                {formatDate(nextFlw.date)}
                              </span>
                              <div className="text-[11px] text-muted-foreground">{nextFlw.type} • {nextFlw.time}</div>
                            </div>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-xs text-muted-foreground">
                          {customer.referredBy || '—'}
                          {customer.referredPhone ? ` (${formatPhone(customer.referredPhone)})` : ''}
                        </td>
                        <td className="px-4 py-3.5">
                          <StatusChip status={customer.status} />
                        </td>
                        <td className="px-4 py-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                          <RowMenu
                            label={`Actions for ${customer.name}`}
                            items={[
                              { label: 'View details', onSelect: () => setSelectedId(customer.id) },
                              { label: 'Edit customer', onSelect: () => navigate(`/customers/${customer.id}`) },
                              { label: 'Delete customer', onSelect: () => setDeleteId(customer.id), destructive: true },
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
                {filtered.length} customers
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

      {/* Customer Detail Drawer */}
      <DetailDrawer
        open={Boolean(selected)}
        onClose={() => setSelectedId(null)}
        title={selected ? selected.name : 'Customer Details'}
      >
        {selected ? (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-mono text-xs font-semibold text-muted-foreground">{selected.customerCode}</p>
                <h3 className="text-lg font-bold text-foreground">{selected.name}</h3>
              </div>
              <StatusChip status={selected.status} />
            </div>

            <div className="rounded-lg border border-border bg-card p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">Mobile Number</span>
                <a
                  href={`tel:${selected.phone}`}
                  className="flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
                >
                  <Phone size={14} />
                  {formatPhone(selected.phone)}
                </a>
              </div>

              {selected.email ? (
                <div className="flex items-center justify-between border-t border-border pt-2">
                  <span className="text-xs font-medium text-muted-foreground">Email Address</span>
                  <a
                    href={`mailto:${selected.email}`}
                    className="flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
                  >
                    <Mail size={14} />
                    {selected.email}
                  </a>
                </div>
              ) : null}
            </div>

            <div>
              <h4 className="mb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                Location & Address
              </h4>
              <DetailRow label="City" value={selected.city} />
              <DetailRow label="Street Address" value={selected.address} />
            </div>

            <div>
              <h4 className="mb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                Referral Details
              </h4>
              <DetailRow label="Referred By" value={selected.referredBy || 'Direct / Walk-in'} />
              {selected.referredPhone ? (
                <DetailRow
                  label="Referrer Phone"
                  value={
                    <a href={`tel:${selected.referredPhone}`} className="text-primary hover:underline">
                      {formatPhone(selected.referredPhone)}
                    </a>
                  }
                />
              ) : null}
            </div>

            <div>
              <h4 className="mb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                Additional Notes & Preferences
              </h4>
              <div className="rounded-lg border border-border bg-muted/40 p-3.5 text-sm leading-relaxed text-foreground whitespace-pre-wrap">
                {selected.additionalNotes || 'No additional notes provided.'}
              </div>
            </div>

            <DetailRow label="Registered On" value={formatDate(selected.createdAt)} />

            {/* Customer Follow-up History & Scheduler */}
            <div className="border-t border-border pt-4">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    Follow-ups ({followUps.filter((f) => f.customerId === selected.id).length})
                  </h4>
                  <p className="text-[11px] text-muted-foreground">Calls, visits, and meetings with {selected.name}</p>
                </div>
                <Button
                  variant="secondary"
                  className="h-8 px-2.5 text-xs"
                  onClick={() => {
                    setFlwDate(new Date().toISOString().slice(0, 10))
                    setFlwTime('11:00 AM')
                    setFlwType('Call')
                    setFlwDiscussion('')
                    setFlwNextAction('')
                    setFlwModalOpen(true)
                  }}
                >
                  <Plus size={13} className="mr-1" />
                  Schedule
                </Button>
              </div>

              {(() => {
                const customerFollowUps = followUps
                  .filter((f) => f.customerId === selected.id)
                  .sort((a, b) => b.date.localeCompare(a.date))

                if (customerFollowUps.length === 0) {
                  return (
                    <div className="rounded-xl border border-dashed border-border p-4 text-center">
                      <p className="text-xs text-muted-foreground">No follow-ups recorded for this customer.</p>
                      <button
                        type="button"
                        className="mt-1.5 text-xs font-semibold text-primary hover:underline cursor-pointer"
                        onClick={() => {
                          setFlwDate(new Date().toISOString().slice(0, 10))
                          setFlwTime('11:00 AM')
                          setFlwType('Call')
                          setFlwDiscussion('')
                          setFlwNextAction('')
                          setFlwModalOpen(true)
                        }}
                      >
                        + Schedule first follow-up
                      </button>
                    </div>
                  )
                }

                return (
                  <div className="space-y-2.5">
                    {customerFollowUps.map((flw) => {
                      const isPast = flw.status === 'Scheduled' && flw.date < new Date().toISOString().slice(0, 10)
                      const displayStatus = isPast ? 'Overdue' : flw.status
                      return (
                        <div
                          key={flw.id}
                          className="rounded-lg border border-border bg-card p-3 shadow-2xs space-y-1.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5">
                              <span className="rounded bg-muted px-1.5 py-0.5 text-[11px] font-medium text-foreground">
                                {flw.type}
                              </span>
                              <span className="text-xs font-medium text-muted-foreground">
                                {formatDate(flw.date)} • {flw.time}
                              </span>
                            </div>
                            <StatusChip status={displayStatus} />
                          </div>

                          <p className="text-xs text-foreground/90 leading-relaxed whitespace-pre-wrap">
                            {flw.discussion}
                          </p>

                          {flw.nextAction ? (
                            <div className="rounded bg-muted/60 px-2.5 py-1.5 text-[11px] text-foreground/85">
                              <strong className="text-primary-dark">Next Action:</strong> {flw.nextAction}
                            </div>
                          ) : null}

                          {flw.status !== 'Completed' ? (
                            <div className="flex justify-end pt-1">
                              <button
                                type="button"
                                className="flex items-center gap-1 text-[11px] font-medium text-success hover:underline cursor-pointer"
                                onClick={() => {
                                  completeFollowUp(flw.id, 'Completed from customer profile')
                                  toast.success('Follow-up marked completed')
                                }}
                              >
                                <CheckCircle2 size={12} />
                                Mark completed
                              </button>
                            </div>
                          ) : null}
                        </div>
                      )
                    })}
                  </div>
                )
              })()}
            </div>

            {/* Actions inside drawer */}
            <div className="flex items-center justify-between border-t border-border pt-4">
              <Button
                variant="danger"
                onClick={() => {
                  setDeleteId(selected.id)
                }}
              >
                Delete
              </Button>
              <Button
                onClick={() => {
                  setSelectedId(null)
                  navigate(`/customers/${selected.id}`)
                }}
              >
                Edit Customer
              </Button>
            </div>
          </div>
        ) : null}
      </DetailDrawer>

      {/* Schedule Follow-up Modal for Customer */}
      <Modal
        open={flwModalOpen}
        onClose={() => setFlwModalOpen(false)}
        title={selected ? `Schedule Follow-up for ${selected.name}` : 'Schedule Follow-up'}
      >
        <div className="space-y-4 pt-1">
          <div className="grid gap-3 sm:grid-cols-2">
            <DateField
              label="Follow-up Date"
              value={flwDate}
              onChange={setFlwDate}
              required
            />

            <Input
              label="Time"
              name="flwTime"
              placeholder="e.g. 11:30 AM"
              value={flwTime}
              onChange={(e) => setFlwTime(e.target.value)}
            />
          </div>

          <Select
            label="Interaction Type"
            value={flwType}
            options={[
              { value: 'Call', label: 'Call' },
              { value: 'Meeting', label: 'Meeting' },
              { value: 'Site Visit', label: 'Site Visit' },
              { value: 'WhatsApp', label: 'WhatsApp' },
              { value: 'Email', label: 'Email' },
            ]}
            onChange={(v) => setFlwType(v as FollowUpType)}
          />

          <Input
            label="Next Action / Deliverable"
            name="flwNextAction"
            placeholder="e.g. Share floor plan, Discuss quote revisions"
            value={flwNextAction}
            onChange={(e) => setFlwNextAction(e.target.value)}
          />

          <TextArea
            label="Discussion Summary / Agenda"
            name="flwDiscussion"
            placeholder="Agenda, client preferences, or points to discuss..."
            value={flwDiscussion}
            onChange={(e) => setFlwDiscussion(e.target.value)}
            rows={3}
          />

          <div className="mt-5 flex items-center justify-end gap-2 border-t border-border pt-4">
            <Button variant="secondary" onClick={() => setFlwModalOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (!selected || !flwDate) return
                addFollowUp({
                  customerId: selected.id,
                  customerName: selected.name,
                  customerPhone: selected.phone,
                  date: flwDate,
                  time: flwTime.trim() || '11:00 AM',
                  type: flwType,
                  status: 'Scheduled',
                  discussion: flwDiscussion.trim() || 'Scheduled customer follow-up',
                  nextAction: flwNextAction.trim(),
                })
                toast.success('Follow-up scheduled successfully')
                setFlwModalOpen(false)
                setFlwDiscussion('')
                setFlwNextAction('')
              }}
            >
              Schedule Follow-up
            </Button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation Modal */}
      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Delete Customer"
        message={`Are you sure you want to delete ${pendingDelete?.name ?? 'this customer'} (${pendingDelete?.customerCode})? This action cannot be undone.`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onClose={() => setDeleteId(null)}
      />

      {/* Mobile Floating Action Button */}
      <Fab label="Add customer" onClick={() => setIsAddModalOpen(true)} />

      <AddCustomerModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSuccess={loadTenantCustomers}
      />
    </PageFrame>
  )
}
