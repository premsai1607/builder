import {
  Building2,
  Calendar,
  CreditCard,
  FileText,
  IndianRupee,
  LayoutGrid,
  List,
  Mail,
  Phone,
  Plus,
  ShieldCheck,
  Truck,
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
import { formatDate, formatInr, formatPhone } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { Contractor, ContractorCategory } from '@/types'
import { useAuth } from '@/context/AuthContext'
import { tenantApi, type ContractorPayload } from '@/services/tenantApi'
import { AddContractorModal } from '@/components/modals/AddContractorModal'

const pageSize = 6

const categoryBadges: Record<ContractorCategory, string> = {
  'Civil / RCC Structure': 'bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20',
  'Shuttering & Scaffolding': 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20',
  'Electrical & Wiring': 'bg-yellow-500/10 text-yellow-700 dark:text-yellow-400 border-yellow-500/20',
  'Plumbing & Sanitation': 'bg-cyan-500/10 text-cyan-700 dark:text-cyan-400 border-cyan-500/20',
  'Painting & Finishing': 'bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/20',
  'Fabrication & Welding': 'bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20',
  'Flooring & Tiling': 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20',
  'Waterproofing': 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border-indigo-500/20',
  'HVAC & Firefighting': 'bg-orange-500/10 text-orange-700 dark:text-orange-400 border-orange-500/20',
  'Earthwork & Excavation': 'bg-stone-500/10 text-stone-700 dark:text-stone-400 border-stone-500/20',
}

export function Contractors() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const { isTenantUser, tenantSlug, tenantToken } = useAuth()
  const { contractors, projects, deleteContractor } = useData()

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
  const [tenantContractors, setTenantContractors] = useState<Contractor[]>([])
  const [tenantLoading, setTenantLoading] = useState(false)

  const loadTenantContractors = async () => {
    if (!tenantSlug || !tenantToken) return
    setTenantLoading(true)
    try {
      const items = await tenantApi.listContractors(tenantSlug, tenantToken)
      const mapped: Contractor[] = items.map((c) => ({
        id: c.id || '',
        contractorCode: (c.id || 'CON').slice(0, 8).toUpperCase(),
        companyName: c.name,
        contactPerson: c.name,
        phone: c.phone,
        email: c.email,
        category: 'Civil / RCC Structure' as any,
        projectId: 'all',
        projectName: 'General Contracting',
        contractValue: 0,
        amountPaid: 0,
        gstin: '',
        pan: c.panNumber,
        laborStrength: 10,
        paymentTerms: '',
        address: c.address,
        city: '',
        status: (c.status as any) || 'Active',
        startDate: '',
        completionDate: '',
        notes: c.description || '',
        createdAt: c.createdAt || new Date().toISOString()
      }))
      setTenantContractors(mapped)
    } catch (err: any) {
      toast.error(err.message || 'Failed to load contractors')
    } finally {
      setTenantLoading(false)
    }
  }

  useEffect(() => {
    if (isTenantUser) {
      loadTenantContractors()
    }
  }, [isTenantUser, tenantSlug, tenantToken])

  const activeContractors = isTenantUser ? tenantContractors : contractors

  useEffect(() => {
    const open = params.get('open')
    if (open && activeContractors.some((c) => c.id === open)) {
      setSelectedId(open)
    }
  }, [params, activeContractors])

  function handleSelectContractor(id: string | null) {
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

  // Filter contractor list
  const filtered = useMemo(() => {
    return activeContractors.filter((contractor) => {
      const q = search.trim().toLowerCase()
      const matchSearch =
        !q ||
        contractor.companyName.toLowerCase().includes(q) ||
        contractor.contactPerson.toLowerCase().includes(q) ||
        contractor.contractorCode.toLowerCase().includes(q) ||
        contractor.phone.includes(q) ||
        contractor.city.toLowerCase().includes(q) ||
        (contractor.gstin && contractor.gstin.toLowerCase().includes(q))

      const matchProject = projectFilter === 'all' || contractor.projectId === projectFilter
      const matchCategory = categoryFilter === 'all' || contractor.category === categoryFilter
      const matchStatus = statusFilter === 'all' || contractor.status === statusFilter

      return matchSearch && matchProject && matchCategory && matchStatus
    })
  }, [activeContractors, search, projectFilter, categoryFilter, statusFilter])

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
    const activeCount = activeContractors.filter((c) => c.status === 'Active').length
    const totalContractValue = activeContractors.reduce((acc, c) => acc + (c.contractValue || 0), 0)
    const totalPaid = activeContractors.reduce((acc, c) => acc + (c.amountPaid || 0), 0)
    const totalOutstanding = Math.max(0, totalContractValue - totalPaid)
    const totalDeployedWorkers = activeContractors.reduce((acc, c) => acc + (c.laborStrength || 0), 0)

    return {
      activeCount,
      totalContractValue,
      totalPaid,
      totalOutstanding,
      totalDeployedWorkers,
    }
  }, [activeContractors])

  const selectedContractor = activeContractors.find((c) => c.id === selectedId)
  const activeFilters = search !== '' || projectFilter !== 'all' || categoryFilter !== 'all' || statusFilter !== 'all'

  return (
    <PageFrame>
      <PageHeader
        title="Contractors"
        description="Manage construction sub-contractors, work orders, labor strength, and billings"
      >
        <Button onClick={() => setIsAddModalOpen(true)} className="gap-2">
          <Plus size={16} />
          Add contractor
        </Button>
      </PageHeader>

      <Fab label="Add contractor" onClick={() => setIsAddModalOpen(true)} />

      {/* KPI Highlights */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-border bg-card p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">Active Contractors</span>
            <div className="rounded-lg bg-primary/10 p-2 text-primary">
              <Truck size={18} />
            </div>
          </div>
          <div className="mt-2 text-2xl font-bold text-foreground">{stats.activeCount}</div>
          <p className="mt-1 text-xs text-muted-foreground">
            {stats.totalDeployedWorkers} workers deployed on sites
          </p>
        </div>

        <div className="rounded-xl border border-border bg-card p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">Total Contract Value</span>
            <div className="rounded-lg bg-blue-500/10 p-2 text-blue-600">
              <IndianRupee size={18} />
            </div>
          </div>
          <div className="mt-2 text-2xl font-bold text-foreground">{formatInr(stats.totalContractValue)}</div>
          <p className="mt-1 text-xs text-muted-foreground">Agreed work orders</p>
        </div>

        <div className="rounded-xl border border-border bg-card p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">Total Paid (RA Bills)</span>
            <div className="rounded-lg bg-emerald-500/10 p-2 text-emerald-600">
              <CreditCard size={18} />
            </div>
          </div>
          <div className="mt-2 text-2xl font-bold text-foreground">{formatInr(stats.totalPaid)}</div>
          <p className="mt-1 text-xs text-muted-foreground">
            {stats.totalContractValue > 0
              ? `${Math.round((stats.totalPaid / stats.totalContractValue) * 100)}% settled`
              : '0% settled'}
          </p>
        </div>

        <div className="rounded-xl border border-border bg-card p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">Total Balance Due</span>
            <div className="rounded-lg bg-amber-500/10 p-2 text-amber-600">
              <FileText size={18} />
            </div>
          </div>
          <div className="mt-2 text-2xl font-bold text-foreground">{formatInr(stats.totalOutstanding)}</div>
          <p className="mt-1 text-xs text-muted-foreground">Pending milestone releases</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <Input
          label="Search"
          placeholder="Agency, person, GSTIN..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            setPage(1)
          }}
        />

        <Select
          label="Specialization"
          value={categoryFilter}
          onChange={(v) => {
            setCategoryFilter(v)
            setPage(1)
          }}
          options={[
            { value: 'all', label: 'All Specializations' },
            { value: 'Civil / RCC Structure', label: 'Civil / RCC Structure' },
            { value: 'Shuttering & Scaffolding', label: 'Shuttering & Scaffolding' },
            { value: 'Electrical & Wiring', label: 'Electrical & Wiring' },
            { value: 'Plumbing & Sanitation', label: 'Plumbing & Sanitation' },
            { value: 'Painting & Finishing', label: 'Painting & Finishing' },
            { value: 'Fabrication & Welding', label: 'Fabrication & Welding' },
            { value: 'Flooring & Tiling', label: 'Flooring & Tiling' },
            { value: 'Waterproofing', label: 'Waterproofing' },
            { value: 'HVAC & Firefighting', label: 'HVAC & Firefighting' },
            { value: 'Earthwork & Excavation', label: 'Earthwork & Excavation' },
          ]}
        />

        <Select
          label="Construction Site"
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
            { value: 'Active', label: 'Active on Site' },
            { value: 'Under Review', label: 'Under Review / Bidding' },
            { value: 'Completed', label: 'Completed' },
            { value: 'Inactive', label: 'Inactive' },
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
          title="No contractors found"
          description={
            activeFilters
              ? 'No sub-contractors match your search criteria. Try resetting filters.'
              : 'No contractors registered in the system yet.'
          }
          actionLabel={activeFilters ? 'Clear filters' : 'Add contractor'}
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
            {rows.map((contractor) => {
              const balance = Math.max(0, contractor.contractValue - contractor.amountPaid)
              const percentPaid =
                contractor.contractValue > 0
                  ? Math.min(100, Math.round((contractor.amountPaid / contractor.contractValue) * 100))
                  : 0

              return (
                <div
                  key={contractor.id}
                  className="group relative flex flex-col justify-between rounded-xl border border-border bg-card p-5 shadow-xs transition-all hover:border-primary/40 hover:shadow-md"
                >
                  <div>
                    {/* Top Row: Code, Status, RowMenu */}
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="font-mono text-xs font-semibold text-muted-foreground">
                          {contractor.contractorCode}
                        </span>
                        <h3
                          className="font-bold text-base text-foreground hover:text-primary transition-colors cursor-pointer mt-0.5"
                          onClick={() => handleSelectContractor(contractor.id)}
                        >
                          {contractor.companyName}
                        </h3>
                        <p className="text-xs text-muted-foreground">
                          Contact: <span className="font-medium text-foreground">{contractor.contactPerson}</span>
                        </p>
                      </div>

                      <RowMenu
                        label={`Actions for ${contractor.companyName}`}
                        items={[
                          { label: 'View details', onSelect: () => handleSelectContractor(contractor.id) },
                          { label: 'Edit contractor', onSelect: () => navigate(`/contractors/${contractor.id}`) },
                          { label: 'Delete contractor', onSelect: () => setDeleteId(contractor.id), destructive: true },
                        ]}
                      />
                    </div>

                    {/* Trade & Project Tags */}
                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      <span
                        className={cn(
                          'inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium',
                          categoryBadges[contractor.category] ?? 'bg-muted text-muted-foreground',
                        )}
                      >
                        <Wrench size={12} />
                        {contractor.category}
                      </span>

                      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground bg-muted/60 px-2 py-0.5 rounded-md">
                        <Building2 size={12} />
                        {contractor.projectName || 'Unassigned'}
                      </span>
                    </div>

                    {/* Workforce & Location */}
                    <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground border-y border-border/50 py-2">
                      <span className="flex items-center gap-1 font-medium text-foreground">
                        <Users size={13} className="text-primary" />
                        {contractor.laborStrength} Workers
                      </span>
                      <span>{contractor.city || 'Hyderabad'}</span>
                      <StatusChip status={contractor.status} />
                    </div>

                    {/* Financial Progress Meter */}
                    <div className="mt-3 space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">Contract: {formatInr(contractor.contractValue)}</span>
                        <span className="font-medium text-emerald-600 dark:text-emerald-400">
                          Paid: {formatInr(contractor.amountPaid)}
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                          style={{ width: `${percentPaid}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                        <span>{percentPaid}% Settled</span>
                        <span className="font-semibold text-foreground">Due: {formatInr(balance)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Card Bottom CTA */}
                  <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-xs">
                    <a
                      href={`tel:${contractor.phone}`}
                      className="flex items-center gap-1 text-muted-foreground hover:text-primary transition-colors"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Phone size={13} />
                      {formatPhone(contractor.phone)}
                    </a>

                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 text-xs text-primary"
                      onClick={() => handleSelectContractor(contractor.id)}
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
                Showing {(page - 1) * pageSize + 1} to {Math.min(filtered.length, page * pageSize)} of {filtered.length} contractors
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
                  <th className="px-4 py-3">Contractor / Agency</th>
                  <th className="px-4 py-3">Specialization</th>
                  <th className="px-4 py-3">Project Site</th>
                  <th className="px-4 py-3">Labor Strength</th>
                  <th className="px-4 py-3 text-right">Contract Value</th>
                  <th className="px-4 py-3 text-right">Paid</th>
                  <th className="px-4 py-3 text-right">Balance Due</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rows.map((contractor) => {
                  const balance = Math.max(0, contractor.contractValue - contractor.amountPaid)
                  return (
                    <tr
                      key={contractor.id}
                      className="cursor-pointer hover:bg-muted/30 transition-colors"
                      onClick={() => handleSelectContractor(contractor.id)}
                    >
                      <td className="px-4 py-3">
                        <div className="font-semibold text-foreground">{contractor.companyName}</div>
                        <div className="text-xs text-muted-foreground">
                          {contractor.contractorCode} • {contractor.contactPerson} ({formatPhone(contractor.phone)})
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={cn(
                            'inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium',
                            categoryBadges[contractor.category] ?? 'bg-muted text-muted-foreground',
                          )}
                        >
                          {contractor.category}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {contractor.projectName || 'Unassigned'}
                      </td>
                      <td className="px-4 py-3 font-medium text-foreground">
                        {contractor.laborStrength} workers
                      </td>
                      <td className="px-4 py-3 text-right font-medium text-foreground">
                        {formatInr(contractor.contractValue)}
                      </td>
                      <td className="px-4 py-3 text-right font-medium text-emerald-600 dark:text-emerald-400">
                        {formatInr(contractor.amountPaid)}
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-foreground">
                        {formatInr(balance)}
                      </td>
                      <td className="px-4 py-3">
                        <StatusChip status={contractor.status} />
                      </td>
                      <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                        <RowMenu
                          label={`Actions for ${contractor.companyName}`}
                          items={[
                            { label: 'View details', onSelect: () => handleSelectContractor(contractor.id) },
                            { label: 'Edit contractor', onSelect: () => navigate(`/contractors/${contractor.id}`) },
                            { label: 'Delete contractor', onSelect: () => setDeleteId(contractor.id), destructive: true },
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
                Showing {(page - 1) * pageSize + 1} to {Math.min(filtered.length, page * pageSize)} of {filtered.length} contractors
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
        open={Boolean(selectedContractor)}
        onClose={() => handleSelectContractor(null)}
        title={selectedContractor ? `${selectedContractor.companyName} (${selectedContractor.contractorCode})` : 'Contractor Details'}
      >
        {selectedContractor && (
          <div className="space-y-6">
            {/* Quick Action Contact Bar */}
            <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/40 p-3">
              <a
                href={`tel:${selectedContractor.phone}`}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-md bg-card border border-border py-2 text-xs font-medium text-foreground shadow-xs hover:border-primary/40 transition-colors"
              >
                <Phone size={14} className="text-primary" />
                Call {formatPhone(selectedContractor.phone)}
              </a>

              {selectedContractor.email && (
                <a
                  href={`mailto:${selectedContractor.email}`}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-md bg-card border border-border py-2 text-xs font-medium text-foreground shadow-xs hover:border-primary/40 transition-colors"
                >
                  <Mail size={14} className="text-primary" />
                  Email Agency
                </a>
              )}
            </div>

            {/* Commercial Overview */}
            <div className="rounded-lg border border-border p-4 bg-card space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <CreditCard size={14} />
                Financial Summary & RA Billing
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <span className="text-xs text-muted-foreground">Total Contract Value</span>
                  <p className="text-base font-bold text-foreground">
                    {formatInr(selectedContractor.contractValue)}
                  </p>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground">Total Amount Paid</span>
                  <p className="text-base font-bold text-emerald-600 dark:text-emerald-400">
                    {formatInr(selectedContractor.amountPaid)}
                  </p>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground">Outstanding Balance</span>
                  <p className="text-base font-bold text-amber-600 dark:text-amber-400">
                    {formatInr(Math.max(0, selectedContractor.contractValue - selectedContractor.amountPaid))}
                  </p>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground">Settlement Ratio</span>
                  <p className="text-base font-bold text-foreground">
                    {selectedContractor.contractValue > 0
                      ? `${Math.round((selectedContractor.amountPaid / selectedContractor.contractValue) * 100)}%`
                      : '0%'}
                  </p>
                </div>
              </div>

              {selectedContractor.paymentTerms && (
                <div className="border-t border-border pt-2 text-xs">
                  <span className="text-muted-foreground font-medium">Payment Terms: </span>
                  <span className="text-foreground">{selectedContractor.paymentTerms}</span>
                </div>
              )}
            </div>

            {/* General Contractor Profile */}
            <div className="space-y-1">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Profile & Deployment
              </h4>
              <DetailRow label="Proprietor / Contact Person" value={selectedContractor.contactPerson} />
              <DetailRow label="Specialization / Trade" value={selectedContractor.category} />
              <DetailRow label="Assigned Project" value={selectedContractor.projectName || 'Unassigned'} />
              <DetailRow label="Deployed Workforce" value={`${selectedContractor.laborStrength} workers`} />
              <DetailRow label="City / Hub" value={selectedContractor.city || '—'} />
              <DetailRow label="Office / Workshop Address" value={selectedContractor.address || '—'} />
            </div>

            {/* Compliance & Tax Identification */}
            <div className="space-y-1">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <ShieldCheck size={14} />
                Tax & Legal Compliance
              </h4>
              <DetailRow label="GSTIN Number" value={selectedContractor.gstin || 'Not registered / Unspecified'} />
              <DetailRow label="PAN Number" value={selectedContractor.pan || '—'} />
            </div>

            {/* Work Timeline */}
            <div className="space-y-1">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <Calendar size={14} />
                Contract Timeline
              </h4>
              <DetailRow label="Commencement Date" value={formatDate(selectedContractor.startDate)} />
              <DetailRow
                label="Target Completion"
                value={selectedContractor.completionDate ? formatDate(selectedContractor.completionDate) : 'Open-ended'}
              />
              <DetailRow label="Record Created" value={formatDate(selectedContractor.createdAt)} />
            </div>

            {/* Notes & Scope */}
            {selectedContractor.notes && (
              <div className="rounded-lg border border-border bg-muted/30 p-3 text-xs space-y-1">
                <span className="font-semibold text-muted-foreground">Scope of Work & Notes:</span>
                <p className="text-foreground whitespace-pre-wrap">{selectedContractor.notes}</p>
              </div>
            )}

            {/* Drawer Actions */}
            <div className="flex items-center gap-2 pt-4 border-t border-border">
              <Button
                variant="secondary"
                className="flex-1"
                onClick={() => {
                  handleSelectContractor(null)
                  navigate(`/contractors/${selectedContractor.id}`)
                }}
              >
                Edit Contractor
              </Button>
              <Button
                variant="danger"
                onClick={() => setDeleteId(selectedContractor.id)}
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
        title="Delete Contractor Agreement"
        message="Are you sure you want to remove this contractor from the directory? This action cannot be undone."
        confirmLabel="Delete Contractor"
        onConfirm={async () => {
          if (deleteId) {
            if (isTenantUser && tenantSlug && tenantToken) {
              try {
                await tenantApi.deleteContractor(tenantSlug, tenantToken, deleteId)
                toast.success('Contractor removed successfully.')
                loadTenantContractors()
              } catch (err: any) {
                toast.error(err.message || 'Failed to delete contractor')
              }
            } else {
              deleteContractor(deleteId)
              toast.success('Contractor removed successfully.')
            }
            if (selectedId === deleteId) handleSelectContractor(null)
            setDeleteId(null)
          }
        }}
        onClose={() => setDeleteId(null)}
      />

      <AddContractorModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSuccess={loadTenantContractors}
      />
    </PageFrame>
  )
}
