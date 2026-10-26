import {
  Building2,
  CreditCard,
  FileText,
  IndianRupee,
  LayoutGrid,
  List,
  Mail,
  Package,
  Phone,
  Plus,
  ShieldCheck,
  Star,
  Truck,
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
import { formatDate, formatInr, formatPhone, maskAccount } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { Supplier, SupplierCategory } from '@/types'
import { useAuth } from '@/context/AuthContext'
import { tenantApi, type SupplierPayload } from '@/services/tenantApi'
import { AddSupplierModal } from '@/components/modals/AddSupplierModal'

const pageSize = 6

const categoryBadges: Record<SupplierCategory, string> = {
  'Cement & RMC': 'bg-stone-500/10 text-stone-700 dark:text-stone-400 border-stone-500/20',
  'TMT Steel & Rebars': 'bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20',
  'Sand & Aggregates': 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20',
  'Bricks & AAC Blocks': 'bg-orange-500/10 text-orange-700 dark:text-orange-400 border-orange-500/20',
  'Plumbing & Sanitary': 'bg-cyan-500/10 text-cyan-700 dark:text-cyan-400 border-cyan-500/20',
  'Electrical & Lighting': 'bg-yellow-500/10 text-yellow-700 dark:text-yellow-400 border-yellow-500/20',
  'Paints & Chemicals': 'bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/20',
  'Tiles & Marble': 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20',
  'Wood & Hardware': 'bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20',
  'Glass & Aluminium': 'bg-teal-500/10 text-teal-700 dark:text-teal-400 border-teal-500/20',
}

export function Suppliers() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const { isTenantUser, tenantSlug, tenantToken } = useAuth()
  const { suppliers, projects, deleteSupplier } = useData()

  const [mode, setMode] = useState<'grid' | 'list'>('grid')
  const [search, setSearch] = useState('')
  const [projectFilter, setProjectFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)

  // Tenant state
  const [tenantSuppliers, setTenantSuppliers] = useState<Supplier[]>([])
  const [tenantLoading, setTenantLoading] = useState(false)

  const loadTenantSuppliers = async () => {
    if (!tenantSlug || !tenantToken) return
    setTenantLoading(true)
    try {
      const items = await tenantApi.listSuppliers(tenantSlug, tenantToken)
      const mapped: Supplier[] = items.map((s) => ({
        id: s.id || '',
        supplierCode: (s.id || 'SUP').slice(0, 8).toUpperCase(),
        vendorName: s.supplierFirmName,
        contactPerson: s.name,
        phone: s.mobileNumber,
        email: s.email,
        category: 'Cement & RMC' as any,
        projectId: 'all',
        projectName: 'General Procurement',
        creditPeriodDays: 30,
        creditLimit: 0,
        totalBilled: 0,
        amountPaid: 0,
        gstin: s.gstNumber,
        pan: '',
        bankName: '',
        accountNumber: '',
        ifsc: '',
        address: s.address,
        city: s.city,
        status: (s.status as any) || 'Active',
        rating: 5,
        notes: '',
        createdAt: s.createdAt || new Date().toISOString()
      }))
      setTenantSuppliers(mapped)
    } catch (err: any) {
      toast.error(err.message || 'Failed to load suppliers')
    } finally {
      setTenantLoading(false)
    }
  }

  useEffect(() => {
    if (isTenantUser) {
      loadTenantSuppliers()
    }
  }, [isTenantUser, tenantSlug, tenantToken])

  const activeSuppliers = isTenantUser ? tenantSuppliers : suppliers

  useEffect(() => {
    const open = params.get('open')
    if (open && activeSuppliers.some((s) => s.id === open)) {
      setSelectedId(open)
    }
  }, [params, activeSuppliers])

  function handleSelectSupplier(id: string | null) {
    setSelectedId(id)
    if (id) {
      setParams((prev) => {
        const next = new URLSearchParams(prev)
        next.set('open', id)
        return next
      })
    } else {
      setParams((prev) => {
        const next = new URLSearchParams(prev)
        next.delete('open')
        return next
      })
    }
  }

  // Filter supplier list
  const filtered = useMemo(() => {
    return activeSuppliers.filter((supplier) => {
      const q = search.trim().toLowerCase()
      const matchSearch =
        !q ||
        supplier.vendorName.toLowerCase().includes(q) ||
        supplier.contactPerson.toLowerCase().includes(q) ||
        supplier.supplierCode.toLowerCase().includes(q) ||
        supplier.phone.includes(q) ||
        supplier.city.toLowerCase().includes(q) ||
        (supplier.gstin && supplier.gstin.toLowerCase().includes(q))

      const matchProject = projectFilter === 'all' || supplier.projectId === projectFilter
      const matchCategory = categoryFilter === 'all' || supplier.category === categoryFilter
      const matchStatus = statusFilter === 'all' || supplier.status === statusFilter

      return matchSearch && matchProject && matchCategory && matchStatus
    })
  }, [activeSuppliers, search, projectFilter, categoryFilter, statusFilter])

  // Pagination
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const rows = useMemo(() => {
    const start = (page - 1) * pageSize
    return filtered.slice(start, start + pageSize)
  }, [filtered, page])

  useEffect(() => {
    if (page > totalPages) setPage(1)
  }, [totalPages, page])

  // KPIs
  const stats = useMemo(() => {
    const activeCount = activeSuppliers.filter((s) => s.status === 'Active' || s.status === 'Preferred').length
    const totalBilled = activeSuppliers.reduce((acc, s) => acc + (s.totalBilled || 0), 0)
    const totalPaid = activeSuppliers.reduce((acc, s) => acc + (s.amountPaid || 0), 0)
    const totalOutstanding = Math.max(0, totalBilled - totalPaid)

    return {
      activeCount,
      totalBilled,
      totalPaid,
      totalOutstanding,
    }
  }, [activeSuppliers])

  const selectedSupplier = activeSuppliers.find((s) => s.id === selectedId)
  const activeFilters = search !== '' || projectFilter !== 'all' || categoryFilter !== 'all' || statusFilter !== 'all'

  return (
    <PageFrame>
      <PageHeader
        title="Suppliers & Vendors"
        description={
          isTenantUser
            ? `Vendor and material procurement directory stored in company database (${tenantSlug})`
            : "Manage building material suppliers, procurement credit lines, GST invoicing, and payables"
        }
      >
        <Button onClick={() => setIsAddModalOpen(true)} className="gap-2">
          <Plus size={16} />
          Add supplier
        </Button>
      </PageHeader>

      <Fab label="Add supplier" onClick={() => setIsAddModalOpen(true)} />

      {/* KPI Highlights */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-border bg-card p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">Active Material Vendors</span>
            <div className="rounded-lg bg-primary/10 p-2 text-primary">
              <Package size={18} />
            </div>
          </div>
          <div className="mt-2 text-2xl font-bold text-foreground">{stats.activeCount}</div>
          <p className="mt-1 text-xs text-muted-foreground">Depots & stockists onboarded</p>
        </div>

        <div className="rounded-xl border border-border bg-card p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">Total Material Invoiced</span>
            <div className="rounded-lg bg-blue-500/10 p-2 text-blue-600">
              <IndianRupee size={18} />
            </div>
          </div>
          <div className="mt-2 text-2xl font-bold text-foreground">{formatInr(stats.totalBilled)}</div>
          <p className="mt-1 text-xs text-muted-foreground">Cumulative purchase invoices</p>
        </div>

        <div className="rounded-xl border border-border bg-card p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">Payments Released</span>
            <div className="rounded-lg bg-emerald-500/10 p-2 text-emerald-600">
              <CreditCard size={18} />
            </div>
          </div>
          <div className="mt-2 text-2xl font-bold text-foreground">{formatInr(stats.totalPaid)}</div>
          <p className="mt-1 text-xs text-muted-foreground">
            {stats.totalBilled > 0
              ? `${Math.round((stats.totalPaid / stats.totalBilled) * 100)}% settled`
              : '0% settled'}
          </p>
        </div>

        <div className="rounded-xl border border-border bg-card p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">Outstanding Payables</span>
            <div className="rounded-lg bg-amber-500/10 p-2 text-amber-600">
              <FileText size={18} />
            </div>
          </div>
          <div className="mt-2 text-2xl font-bold text-foreground">{formatInr(stats.totalOutstanding)}</div>
          <p className="mt-1 text-xs text-muted-foreground">Due against credit terms</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <Input
          label="Search"
          placeholder="Vendor, person, GSTIN..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            setPage(1)
          }}
        />

        <Select
          label="Material Category"
          value={categoryFilter}
          onChange={(v) => {
            setCategoryFilter(v)
            setPage(1)
          }}
          options={[
            { value: 'all', label: 'All Material Categories' },
            { value: 'Cement & RMC', label: 'Cement & RMC' },
            { value: 'TMT Steel & Rebars', label: 'TMT Steel & Rebars' },
            { value: 'Sand & Aggregates', label: 'Sand & Aggregates' },
            { value: 'Bricks & AAC Blocks', label: 'Bricks & AAC Blocks' },
            { value: 'Plumbing & Sanitary', label: 'Plumbing & Sanitary' },
            { value: 'Electrical & Lighting', label: 'Electrical & Lighting' },
            { value: 'Paints & Chemicals', label: 'Paints & Chemicals' },
            { value: 'Tiles & Marble', label: 'Tiles & Marble' },
            { value: 'Wood & Hardware', label: 'Wood & Hardware' },
            { value: 'Glass & Aluminium', label: 'Glass & Aluminium' },
          ]}
        />

        <Select
          label="Project Site"
          value={projectFilter}
          onChange={(v) => {
            setProjectFilter(v)
            setPage(1)
          }}
          options={[
            { value: 'all', label: 'All Construction Sites' },
            ...projects.map((p) => ({ value: p.id, label: p.name })),
          ]}
        />

        <Select
          label="Status"
          value={statusFilter}
          onChange={(v) => {
            setStatusFilter(v)
            setPage(1)
          }}
          options={[
            { value: 'all', label: 'All Statuses' },
            { value: 'Preferred', label: 'Preferred Vendor' },
            { value: 'Active', label: 'Active Vendor' },
            { value: 'Under Review', label: 'Under Review' },
            { value: 'Blocked', label: 'Blocked' },
          ]}
        />

        <div className="flex items-end gap-2">
          {activeFilters && (
            <Button
              variant="secondary"
              className="h-12"
              onClick={() => {
                setSearch('')
                setProjectFilter('all')
                setCategoryFilter('all')
                setStatusFilter('all')
                setPage(1)
              }}
            >
              Reset
            </Button>
          )}

          <div className="flex items-center gap-1 rounded-lg border border-border bg-card p-1">
            <button
              type="button"
              className={cn(
                'flex h-10 w-10 items-center justify-center rounded-md transition-colors',
                mode === 'grid' ? 'bg-primary-soft text-primary-dark font-medium' : 'text-muted-foreground hover:bg-muted',
              )}
              onClick={() => setMode('grid')}
              aria-label="Grid view"
            >
              <LayoutGrid size={18} />
            </button>
            <button
              type="button"
              className={cn(
                'flex h-10 w-10 items-center justify-center rounded-md transition-colors',
                mode === 'list' ? 'bg-primary-soft text-primary-dark font-medium' : 'text-muted-foreground hover:bg-muted',
              )}
              onClick={() => setMode('list')}
              aria-label="Table view"
            >
              <List size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Content Area */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No suppliers found"
          description={
            activeFilters
              ? 'No material vendors match your search criteria. Try resetting filters.'
              : isTenantUser
                ? `No suppliers registered in ${tenantSlug} database yet.`
                : 'No suppliers registered in the directory yet.'
          }
          actionLabel={activeFilters ? 'Clear filters' : 'Add supplier'}
          onAction={() => {
            if (activeFilters) {
              setSearch('')
              setProjectFilter('all')
              setCategoryFilter('all')
              setStatusFilter('all')
              return
            }
            setIsAddModalOpen(true)
          }}
        />
      ) : mode === 'grid' ? (
        /* Grid Mode */
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {rows.map((supplier) => {
              const payable = Math.max(0, supplier.totalBilled - supplier.amountPaid)
              const percentPaid =
                supplier.totalBilled > 0
                  ? Math.min(100, Math.round((supplier.amountPaid / supplier.totalBilled) * 100))
                  : 0

              return (
                <div
                  key={supplier.id}
                  className="group relative flex flex-col justify-between rounded-xl border border-border bg-card p-5 shadow-xs transition-all hover:border-primary/40 hover:shadow-md"
                >
                  <div>
                    {/* Top Row: Code, Status, RowMenu */}
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-muted-foreground">
                            {supplier.supplierCode}
                          </span>
                          {supplier.rating > 0 && (
                            <span className="inline-flex items-center gap-0.5 text-xs text-amber-500 font-semibold">
                              <Star size={12} className="fill-amber-400 text-amber-400" />
                              {supplier.rating}.0
                            </span>
                          )}
                        </div>
                        <h3
                          className="font-bold text-base text-foreground hover:text-primary transition-colors cursor-pointer mt-0.5"
                          onClick={() => handleSelectSupplier(supplier.id)}
                        >
                          {supplier.vendorName}
                        </h3>
                        <p className="text-xs text-muted-foreground">
                          Contact: <span className="font-medium text-foreground">{supplier.contactPerson}</span>
                        </p>
                      </div>

                      <RowMenu
                        label={`Actions for ${supplier.vendorName}`}
                        items={[
                          { label: 'View details', onSelect: () => handleSelectSupplier(supplier.id) },
                          { label: 'Edit supplier', onSelect: () => navigate(`/suppliers/${supplier.id}`) },
                          { label: 'Delete supplier', onSelect: () => setDeleteId(supplier.id), destructive: true },
                        ]}
                      />
                    </div>

                    {/* Material & Project Site Tags */}
                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      <span
                        className={cn(
                          'inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium',
                          categoryBadges[supplier.category] ?? 'bg-muted text-muted-foreground',
                        )}
                      >
                        <Truck size={12} />
                        {supplier.category}
                      </span>

                      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground bg-muted/60 px-2 py-0.5 rounded-md">
                        <Building2 size={12} />
                        {supplier.projectName || 'General Supply'}
                      </span>
                    </div>

                    {/* Credit Terms & Status */}
                    <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground border-y border-border/50 py-2">
                      <span className="font-medium text-foreground">
                        Credit: {supplier.creditPeriodDays} Days
                      </span>
                      <span>Limit: {formatInr(supplier.creditLimit)}</span>
                      <StatusChip status={supplier.status} />
                    </div>

                    {/* Financial Invoicing & Payment Meter */}
                    <div className="mt-3 space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">Invoiced: {formatInr(supplier.totalBilled)}</span>
                        <span className="font-medium text-emerald-600 dark:text-emerald-400">
                          Paid: {formatInr(supplier.amountPaid)}
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                          style={{ width: `${percentPaid}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                        <span>{percentPaid}% Cleared</span>
                        <span className="font-semibold text-foreground">Due: {formatInr(payable)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Card Bottom CTA */}
                  <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-xs">
                    <a
                      href={`tel:${supplier.phone}`}
                      className="flex items-center gap-1 text-muted-foreground hover:text-primary transition-colors"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Phone size={13} />
                      {formatPhone(supplier.phone)}
                    </a>

                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 text-xs text-primary"
                      onClick={() => handleSelectSupplier(supplier.id)}
                    >
                      View Details
                    </Button>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-border pt-4">
              <span className="text-xs text-muted-foreground">
                Showing {(page - 1) * pageSize + 1} to {Math.min(filtered.length, page * pageSize)} of {filtered.length} suppliers
              </span>
              <div className="flex items-center gap-2">
                <Button variant="secondary" size="sm" disabled={page === 1} onClick={() => setPage((p) => p - 1)}>
                  Previous
                </Button>
                <span className="text-xs font-medium">
                  {page} / {totalPages}
                </span>
                <Button variant="secondary" size="sm" disabled={page === totalPages} onClick={() => setPage((p) => p + 1)}>
                  Next
                </Button>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Table View */
        <div className="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-muted/40 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Supplier / Depot</th>
                  <th className="px-4 py-3">Material Category</th>
                  <th className="px-4 py-3">Primary Site</th>
                  <th className="px-4 py-3">Credit Terms</th>
                  <th className="px-4 py-3 text-right">Invoiced</th>
                  <th className="px-4 py-3 text-right">Paid</th>
                  <th className="px-4 py-3 text-right">Outstanding</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rows.map((supplier) => {
                  const payable = Math.max(0, supplier.totalBilled - supplier.amountPaid)
                  return (
                    <tr
                      key={supplier.id}
                      className="cursor-pointer hover:bg-muted/30 transition-colors"
                      onClick={() => handleSelectSupplier(supplier.id)}
                    >
                      <td className="px-4 py-3">
                        <div className="font-semibold text-foreground">{supplier.vendorName}</div>
                        <div className="text-xs text-muted-foreground">
                          {supplier.supplierCode} • {supplier.contactPerson} ({formatPhone(supplier.phone)})
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={cn(
                            'inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium',
                            categoryBadges[supplier.category] ?? 'bg-muted text-muted-foreground',
                          )}
                        >
                          {supplier.category}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {supplier.projectName || 'General Supply'}
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        <div className="font-medium text-foreground">{supplier.creditPeriodDays} Days Credit</div>
                        <div>Limit: {formatInr(supplier.creditLimit)}</div>
                      </td>
                      <td className="px-4 py-3 text-right font-medium text-foreground">
                        {formatInr(supplier.totalBilled)}
                      </td>
                      <td className="px-4 py-3 text-right font-medium text-emerald-600 dark:text-emerald-400">
                        {formatInr(supplier.amountPaid)}
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-foreground">
                        {formatInr(payable)}
                      </td>
                      <td className="px-4 py-3">
                        <StatusChip status={supplier.status} />
                      </td>
                      <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                        <RowMenu
                          label={`Actions for ${supplier.vendorName}`}
                          items={[
                            { label: 'View details', onSelect: () => handleSelectSupplier(supplier.id) },
                            { label: 'Edit supplier', onSelect: () => navigate(`/suppliers/${supplier.id}`) },
                            { label: 'Delete supplier', onSelect: () => setDeleteId(supplier.id), destructive: true },
                          ]}
                        />
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-border p-4">
              <span className="text-xs text-muted-foreground">
                Showing {(page - 1) * pageSize + 1} to {Math.min(filtered.length, page * pageSize)} of {filtered.length} suppliers
              </span>
              <div className="flex items-center gap-2">
                <Button variant="secondary" size="sm" disabled={page === 1} onClick={() => setPage((p) => p - 1)}>
                  Previous
                </Button>
                <span className="text-xs font-medium">
                  {page} / {totalPages}
                </span>
                <Button variant="secondary" size="sm" disabled={page === totalPages} onClick={() => setPage((p) => p + 1)}>
                  Next
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Detail Drawer */}
      <DetailDrawer
        open={Boolean(selectedSupplier)}
        onClose={() => handleSelectSupplier(null)}
        title={selectedSupplier ? `${selectedSupplier.vendorName} (${selectedSupplier.supplierCode})` : 'Supplier Details'}
      >
        {selectedSupplier && (
          <div className="space-y-6">
            {/* Quick Action Contact Bar */}
            <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/40 p-3">
              <a
                href={`tel:${selectedSupplier.phone}`}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-md bg-card border border-border py-2 text-xs font-medium text-foreground shadow-xs hover:border-primary/40 transition-colors"
              >
                <Phone size={14} className="text-primary" />
                Call {formatPhone(selectedSupplier.phone)}
              </a>

              {selectedSupplier.email && (
                <a
                  href={`mailto:${selectedSupplier.email}`}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-md bg-card border border-border py-2 text-xs font-medium text-foreground shadow-xs hover:border-primary/40 transition-colors"
                >
                  <Mail size={14} className="text-primary" />
                  Email Orders
                </a>
              )}
            </div>

            {/* Commercial Overview */}
            <div className="rounded-lg border border-border p-4 bg-card space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <CreditCard size={14} />
                Financial Summary & Payables
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <span className="text-xs text-muted-foreground">Total Invoiced</span>
                  <p className="text-base font-bold text-foreground">
                    {formatInr(selectedSupplier.totalBilled)}
                  </p>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground">Total Paid to Date</span>
                  <p className="text-base font-bold text-emerald-600 dark:text-emerald-400">
                    {formatInr(selectedSupplier.amountPaid)}
                  </p>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground">Outstanding Payable</span>
                  <p className="text-base font-bold text-amber-600 dark:text-amber-400">
                    {formatInr(Math.max(0, selectedSupplier.totalBilled - selectedSupplier.amountPaid))}
                  </p>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground">Credit Terms</span>
                  <p className="text-base font-bold text-foreground">
                    {selectedSupplier.creditPeriodDays} Days
                  </p>
                </div>
              </div>

              <div className="border-t border-border pt-2 flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Authorized Credit Limit:</span>
                <span className="font-semibold text-foreground">{formatInr(selectedSupplier.creditLimit)}</span>
              </div>
            </div>

            {/* General Supplier Profile */}
            <div className="space-y-1">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Profile & Primary Site
              </h4>
              <DetailRow label="Contact Representative" value={selectedSupplier.contactPerson} />
              <DetailRow label="Material Specialization" value={selectedSupplier.category} />
              <DetailRow label="Primary Deployment Site" value={selectedSupplier.projectName || 'General Supply'} />
              <DetailRow label="Rating / Tier" value={`${selectedSupplier.rating} Stars`} />
              <DetailRow label="Supply City / Hub" value={selectedSupplier.city || '—'} />
              <DetailRow label="Yard / Warehouse Address" value={selectedSupplier.address || '—'} />
            </div>

            {/* Bank Account & Tax Compliance */}
            <div className="space-y-1">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <ShieldCheck size={14} />
                Tax Compliance & Settlement Bank
              </h4>
              <DetailRow label="GSTIN Number" value={selectedSupplier.gstin || 'Not registered / Unspecified'} />
              <DetailRow label="PAN Number" value={selectedSupplier.pan || '—'} />
              <DetailRow label="Settlement Bank" value={selectedSupplier.bankName || '—'} />
              <DetailRow
                label="Account Number"
                value={selectedSupplier.accountNumber ? maskAccount(selectedSupplier.accountNumber) : '—'}
              />
              <DetailRow label="IFSC Code" value={selectedSupplier.ifsc || '—'} />
            </div>

            {/* Logistics & Delivery Notes */}
            {selectedSupplier.notes && (
              <div className="rounded-lg border border-border bg-muted/30 p-3 text-xs space-y-1">
                <span className="font-semibold text-muted-foreground">Delivery Terms & Notes:</span>
                <p className="text-foreground whitespace-pre-wrap">{selectedSupplier.notes}</p>
              </div>
            )}

            <div className="text-xs text-muted-foreground">
              Onboarded on: {formatDate(selectedSupplier.createdAt)}
            </div>

            {/* Drawer Actions */}
            <div className="flex items-center gap-2 pt-4 border-t border-border">
              <Button
                variant="secondary"
                className="flex-1"
                onClick={() => {
                  handleSelectSupplier(null)
                  navigate(`/suppliers/${selectedSupplier.id}`)
                }}
              >
                Edit Supplier
              </Button>
              <Button
                variant="danger"
                onClick={() => setDeleteId(selectedSupplier.id)}
              >
                Delete
              </Button>
            </div>
          </div>
        )}
      </DetailDrawer>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Delete Supplier Account"
        message="Are you sure you want to remove this supplier from the directory? Material procurement records and purchase history will be detached."
        confirmLabel="Delete Supplier"
        onConfirm={async () => {
          if (!deleteId) return
          if (isTenantUser && tenantSlug && tenantToken) {
            try {
              await tenantApi.deleteSupplier(tenantSlug, tenantToken, deleteId)
              toast.success('Supplier removed from company database.')
              loadTenantSuppliers()
            } catch (err: any) {
              toast.error(err.message || 'Failed to delete supplier')
            }
          } else {
            deleteSupplier(deleteId)
            toast.success('Supplier removed successfully.')
          }
          if (selectedId === deleteId) handleSelectSupplier(null)
          setDeleteId(null)
        }}
        onClose={() => setDeleteId(null)}
      />

      <AddSupplierModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSuccess={loadTenantSuppliers}
      />
    </PageFrame>
  )
}
