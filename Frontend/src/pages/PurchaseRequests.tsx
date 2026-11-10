import {
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  FileText,
  IndianRupee,
  LayoutGrid,
  List,
  Plus,
  Truck,
  User,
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
import { formatDate, formatInr } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { PurchaseRequestPriority } from '@/types'
import { AddPurchaseRequestModal } from '@/components/modals/AddPurchaseRequestModal'

const pageSize = 6

const priorityBadges: Record<PurchaseRequestPriority, string> = {
  Urgent: 'bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20 font-bold',
  High: 'bg-orange-500/10 text-orange-700 dark:text-orange-400 border-orange-500/20 font-semibold',
  Medium: 'bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20',
  Low: 'bg-stone-500/10 text-stone-700 dark:text-stone-400 border-stone-500/20',
}

export function PurchaseRequests() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const { purchaseRequests, projects, approvePurchaseRequest, deletePurchaseRequest } = useData()

  const [mode, setMode] = useState<'grid' | 'list'>('grid')
  const [search, setSearch] = useState('')
  const [projectFilter, setProjectFilter] = useState('all')
  const [priorityFilter, setPriorityFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)

  useEffect(() => {
    const open = params.get('open')
    if (open && purchaseRequests.some((p) => p.id === open)) {
      setSelectedId(open)
    }
  }, [params, purchaseRequests])

  function handleSelectRequest(id: string | null) {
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

  // Filter purchase requests list
  const filtered = useMemo(() => {
    return purchaseRequests.filter((pr) => {
      const q = search.trim().toLowerCase()
      const matchSearch =
        !q ||
        pr.requestCode.toLowerCase().includes(q) ||
        pr.itemName.toLowerCase().includes(q) ||
        pr.requestedBy.toLowerCase().includes(q) ||
        pr.projectName.toLowerCase().includes(q) ||
        pr.purpose.toLowerCase().includes(q)

      const matchProject = projectFilter === 'all' || pr.projectId === projectFilter
      const matchPriority = priorityFilter === 'all' || pr.priority === priorityFilter
      const matchStatus = statusFilter === 'all' || pr.status === statusFilter

      return matchSearch && matchProject && matchPriority && matchStatus
    })
  }, [purchaseRequests, search, projectFilter, priorityFilter, statusFilter])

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
    const totalCount = purchaseRequests.length
    const pendingCount = purchaseRequests.filter((pr) => pr.status === 'Pending Approval').length
    const approvedCount = purchaseRequests.filter((pr) => pr.status === 'Approved' || pr.status === 'PO Issued').length
    const totalEstimatedValue = purchaseRequests.reduce((acc, pr) => acc + (pr.estimatedCost || 0), 0)

    return {
      totalCount,
      pendingCount,
      approvedCount,
      totalEstimatedValue,
    }
  }, [purchaseRequests])

  const selectedRequest = purchaseRequests.find((pr) => pr.id === selectedId)
  const activeFilters = search !== '' || projectFilter !== 'all' || priorityFilter !== 'all' || statusFilter !== 'all'

  return (
    <PageFrame>
      <PageHeader
        title="Purchase Requests (Site Indents)"
        description="Site engineer material requisitions, procurement approval workflows, and delivery deadlines"
      >
        <Button onClick={() => setIsAddModalOpen(true)} className="gap-2">
          <Plus size={16} />
          Raise purchase request
        </Button>
      </PageHeader>

      <Fab label="Raise request" onClick={() => setIsAddModalOpen(true)} />

      {/* KPI Highlights */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-border/80 bg-card p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">Total Site Indents</span>
            <div className="rounded-lg bg-primary/10 p-2 text-primary">
              <FileText size={18} />
            </div>
          </div>
          <div className="mt-2 text-2xl font-bold text-foreground">{stats.totalCount}</div>
          <p className="mt-1 text-xs text-muted-foreground">Requisitions across construction sites</p>
        </div>

        <div className="rounded-2xl border border-border/80 bg-card p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">Awaiting PM Approval</span>
            <div className="rounded-lg bg-amber-500/10 p-2 text-amber-600">
              <Clock size={18} />
            </div>
          </div>
          <div className="mt-2 text-2xl font-bold text-foreground">{stats.pendingCount}</div>
          <p className="mt-1 text-xs text-muted-foreground">Pending verification by management</p>
        </div>

        <div className="rounded-2xl border border-border/80 bg-card p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">Approved & In PO Pipeline</span>
            <div className="rounded-lg bg-emerald-500/10 p-2 text-emerald-600">
              <CheckCircle2 size={18} />
            </div>
          </div>
          <div className="mt-2 text-2xl font-bold text-foreground">{stats.approvedCount}</div>
          <p className="mt-1 text-xs text-muted-foreground">Approved for vendor dispatch</p>
        </div>

        <div className="rounded-2xl border border-border/80 bg-card p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">Total Indent Budget</span>
            <div className="rounded-lg bg-blue-500/10 p-2 text-blue-600">
              <IndianRupee size={18} />
            </div>
          </div>
          <div className="mt-2 text-2xl font-bold text-foreground">{formatInr(stats.totalEstimatedValue)}</div>
          <p className="mt-1 text-xs text-muted-foreground">Estimated requisition value</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <Input
          label="Search"
          placeholder="PR #, material, engineer..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            setPage(1)
          }}
        />

        <Select
          label="Construction Project"
          value={projectFilter}
          onChange={(v) => {
            setProjectFilter(v)
            setPage(1)
          }}
          options={[
            { value: 'all', label: 'All Project Sites' },
            ...projects.map((p) => ({ value: p.id, label: p.name })),
          ]}
        />

        <Select
          label="Priority / Urgency"
          value={priorityFilter}
          onChange={(v) => {
            setPriorityFilter(v)
            setPage(1)
          }}
          options={[
            { value: 'all', label: 'All Priorities' },
            { value: 'Urgent', label: 'Urgent (24-48 hrs)' },
            { value: 'High', label: 'High Priority' },
            { value: 'Medium', label: 'Medium' },
            { value: 'Low', label: 'Low / Buffer' },
          ]}
        />

        <Select
          label="Approval Status"
          value={statusFilter}
          onChange={(v) => {
            setStatusFilter(v)
            setPage(1)
          }}
          options={[
            { value: 'all', label: 'All Statuses' },
            { value: 'Pending Approval', label: 'Pending Approval' },
            { value: 'Approved', label: 'Approved' },
            { value: 'PO Issued', label: 'PO Issued' },
            { value: 'Partially Received', label: 'Partially Received' },
            { value: 'Completed', label: 'Completed' },
            { value: 'Rejected', label: 'Rejected' },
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
                setPriorityFilter('all')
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
          title="No purchase requests found"
          description={
            activeFilters
              ? 'No material requisitions match your search criteria. Try resetting filters.'
              : 'No purchase requests raised from site yet.'
          }
          actionLabel={activeFilters ? 'Clear filters' : 'Raise purchase request'}
          onAction={() => {
            if (activeFilters) {
              setSearch('')
              setProjectFilter('all')
              setPriorityFilter('all')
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
            {rows.map((pr) => {
              const isUrgent = pr.priority === 'Urgent'
              const isPending = pr.status === 'Pending Approval'

              return (
                <div
                  key={pr.id}
                  className={cn(
                    'group relative flex flex-col justify-between rounded-xl border bg-card p-5 shadow-xs transition-all hover:shadow-md',
                    isUrgent
                      ? 'border-red-500/40 hover:border-red-500'
                      : isPending
                        ? 'border-amber-500/40 hover:border-amber-500'
                        : 'border-border hover:border-primary/40',
                  )}
                >
                  <div>
                    {/* Top Row: Code, Priority, RowMenu */}
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-muted-foreground">
                            {pr.requestCode}
                          </span>
                          <span
                            className={cn(
                              'inline-flex items-center rounded-md border px-2 py-0.5 text-xs',
                              priorityBadges[pr.priority] ?? 'bg-muted text-muted-foreground',
                            )}
                          >
                            {pr.priority}
                          </span>
                        </div>
                        <h3
                          className="font-bold text-base text-foreground hover:text-primary transition-colors cursor-pointer mt-1 line-clamp-1"
                          onClick={() => handleSelectRequest(pr.id)}
                        >
                          {pr.itemName}
                        </h3>
                        <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                          <Building2 size={13} className="shrink-0" />
                          <span className="truncate">{pr.projectName}</span>
                        </p>
                      </div>

                      <RowMenu
                        label={`Actions for ${pr.requestCode}`}
                        items={[
                          { label: 'View details', onSelect: () => handleSelectRequest(pr.id) },
                          ...(isPending
                            ? [
                                {
                                  label: 'Approve Request',
                                  onSelect: () => {
                                    approvePurchaseRequest(pr.id, 'Approved')
                                    toast.success(`Purchase request ${pr.requestCode} approved.`)
                                  },
                                },
                              ]
                            : []),
                          { label: 'Edit request', onSelect: () => navigate(`/purchase-requests/${pr.id}`) },
                          { label: 'Delete request', onSelect: () => setDeleteId(pr.id), destructive: true },
                        ]}
                      />
                    </div>

                    {/* Quantity & Purpose Box */}
                    <div className="mt-3 rounded-lg border border-border/70 bg-muted/30 p-3">
                      <div className="flex items-baseline justify-between">
                        <div>
                          <span className="text-xs text-muted-foreground">Required Quantity</span>
                          <div className="text-xl font-bold text-foreground">
                            {pr.quantity.toLocaleString('en-IN')}{' '}
                            <span className="text-xs font-semibold text-muted-foreground uppercase">{pr.uom}</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="text-xs text-muted-foreground">Estimated Cost</span>
                          <div className="text-base font-bold text-primary">
                            {formatInr(pr.estimatedCost)}
                          </div>
                        </div>
                      </div>

                      <p className="mt-2 text-xs text-foreground font-medium line-clamp-1 border-t border-border/50 pt-1.5">
                        <span className="text-muted-foreground font-normal">Purpose: </span>
                        {pr.purpose}
                      </p>
                    </div>

                    {/* Requisitioner & Target Date */}
                    <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground border-y border-border/50 py-2">
                      <span className="flex items-center gap-1 truncate max-w-[55%]">
                        <User size={13} className="shrink-0 text-muted-foreground" />
                        <span className="truncate">{pr.requestedBy}</span>
                      </span>

                      <span className="flex items-center gap-1 text-foreground font-medium">
                        <Calendar size={13} className="shrink-0 text-primary" />
                        Due {formatDate(pr.requiredByDate)}
                      </span>
                    </div>

                    <div className="mt-2 flex items-center justify-between text-xs">
                      <StatusChip status={pr.status} />
                      <span className="text-[11px] text-muted-foreground">
                        Raised on {formatDate(pr.requestDate)}
                      </span>
                    </div>
                  </div>

                  {/* Card Bottom CTA */}
                  <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-xs">
                    {isPending ? (
                      <Button
                        variant="secondary"
                        size="sm"
                        className="h-7 text-xs text-emerald-600 hover:text-emerald-700"
                        onClick={() => {
                          approvePurchaseRequest(pr.id, 'Approved')
                          toast.success(`Purchase request ${pr.requestCode} approved.`)
                        }}
                      >
                        Approve Indent
                      </Button>
                    ) : (
                      <span className="text-xs text-muted-foreground">
                        Vendor: <span className="text-foreground font-medium truncate">{pr.suggestedSupplierName || 'Open Market'}</span>
                      </span>
                    )}

                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 text-xs text-primary"
                      onClick={() => handleSelectRequest(pr.id)}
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
                Showing {(page - 1) * pageSize + 1} to {Math.min(filtered.length, page * pageSize)} of {filtered.length} requests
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
                  <th className="px-4 py-3">Indent #</th>
                  <th className="px-4 py-3">Material Item</th>
                  <th className="px-4 py-3">Project Site</th>
                  <th className="px-4 py-3 text-right">Required Qty</th>
                  <th className="px-4 py-3 text-right">Estimated Cost</th>
                  <th className="px-4 py-3">Required By</th>
                  <th className="px-4 py-3">Priority</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rows.map((pr) => {
                  return (
                    <tr
                      key={pr.id}
                      className="cursor-pointer hover:bg-muted/30 transition-colors"
                      onClick={() => handleSelectRequest(pr.id)}
                    >
                      <td className="px-4 py-3 font-mono font-semibold text-foreground">
                        {pr.requestCode}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-foreground">{pr.itemName}</div>
                        <div className="text-xs text-muted-foreground line-clamp-1">{pr.purpose}</div>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {pr.projectName}
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-foreground">
                        {pr.quantity.toLocaleString('en-IN')} {pr.uom}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-primary">
                        {formatInr(pr.estimatedCost)}
                      </td>
                      <td className="px-4 py-3 font-medium text-foreground">
                        {formatDate(pr.requiredByDate)}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={cn(
                            'inline-flex items-center rounded-md border px-2 py-0.5 text-xs',
                            priorityBadges[pr.priority] ?? 'bg-muted text-muted-foreground',
                          )}
                        >
                          {pr.priority}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <StatusChip status={pr.status} />
                      </td>
                      <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                        <RowMenu
                          label={`Actions for ${pr.requestCode}`}
                          items={[
                            { label: 'View details', onSelect: () => handleSelectRequest(pr.id) },
                            ...(pr.status === 'Pending Approval'
                              ? [
                                  {
                                    label: 'Approve Request',
                                    onSelect: () => {
                                      approvePurchaseRequest(pr.id, 'Approved')
                                      toast.success(`Purchase request ${pr.requestCode} approved.`)
                                    },
                                  },
                                ]
                              : []),
                            { label: 'Edit request', onSelect: () => navigate(`/purchase-requests/${pr.id}`) },
                            { label: 'Delete request', onSelect: () => setDeleteId(pr.id), destructive: true },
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
                Showing {(page - 1) * pageSize + 1} to {Math.min(filtered.length, page * pageSize)} of {filtered.length} requests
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
        open={Boolean(selectedRequest)}
        onClose={() => handleSelectRequest(null)}
        title={selectedRequest ? `Purchase Request ${selectedRequest.requestCode}` : 'Indent Details'}
      >
        {selectedRequest && (
          <div className="space-y-6">
            {/* Action Bar for Pending Approval */}
            {selectedRequest.status === 'Pending Approval' && (
              <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-amber-800 dark:text-amber-300">
                    Awaiting Management Approval
                  </span>
                  <p className="text-[11px] text-muted-foreground">
                    Review requested quantity & budget before issuing vendor PO.
                  </p>
                </div>
                <Button
                  size="sm"
                  onClick={() => {
                    approvePurchaseRequest(selectedRequest.id, 'Approved')
                    toast.success(`Purchase request ${selectedRequest.requestCode} approved.`)
                  }}
                >
                  Approve Indent
                </Button>
              </div>
            )}

            {/* Material & Financial Summary */}
            <div className="rounded-lg border border-border p-4 bg-card space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Material Requisition Summary
                </span>
                <StatusChip status={selectedRequest.status} />
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <span className="text-xs text-muted-foreground">Material Item</span>
                  <p className="text-base font-bold text-foreground line-clamp-1">
                    {selectedRequest.itemName}
                  </p>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground">Estimated Total Budget</span>
                  <p className="text-base font-bold text-primary">
                    {formatInr(selectedRequest.estimatedCost)}
                  </p>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground">Quantity Required</span>
                  <p className="text-lg font-bold text-foreground">
                    {selectedRequest.quantity.toLocaleString('en-IN')} {selectedRequest.uom}
                  </p>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground">Estimated Unit Rate</span>
                  <p className="text-sm font-semibold text-foreground">
                    {formatInr(selectedRequest.estimatedRate)} / {selectedRequest.uom}
                  </p>
                </div>
              </div>
            </div>

            {/* Project & Timeline */}
            <div className="space-y-1">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Site & Deployment
              </h4>
              <DetailRow label="Construction Project" value={selectedRequest.projectName} />
              <DetailRow label="Requested By" value={selectedRequest.requestedBy} />
              <DetailRow label="Construction Stage / Purpose" value={selectedRequest.purpose} />
              <DetailRow label="Urgency / Priority" value={selectedRequest.priority} />
              <DetailRow label="Indent Request Date" value={formatDate(selectedRequest.requestDate)} />
              <DetailRow label="Required By (Deadline)" value={formatDate(selectedRequest.requiredByDate)} />
            </div>

            {/* Logistics & Preferred Vendor */}
            <div className="space-y-1">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <Truck size={14} />
                Procurement & Site Logistics
              </h4>
              <DetailRow label="Suggested Supplier" value={selectedRequest.suggestedSupplierName || 'Open Market'} />
              <DetailRow label="Delivery & Unloading Point" value={selectedRequest.deliveryLocation || 'General Site Bay'} />
            </div>

            {/* Remarks */}
            {selectedRequest.remarks && (
              <div className="rounded-lg border border-border bg-muted/30 p-3 text-xs space-y-1">
                <span className="font-semibold text-muted-foreground">Engineer Remarks & Justification:</span>
                <p className="text-foreground whitespace-pre-wrap">{selectedRequest.remarks}</p>
              </div>
            )}

            <div className="text-xs text-muted-foreground">
              Indent logged on: {formatDate(selectedRequest.createdAt)}
            </div>

            {/* Drawer Actions */}
            <div className="flex items-center gap-2 pt-4 border-t border-border">
              <Button
                variant="secondary"
                className="flex-1"
                onClick={() => {
                  handleSelectRequest(null)
                  navigate(`/purchase-requests/${selectedRequest.id}`)
                }}
              >
                Edit Request
              </Button>
              <Button
                variant="danger"
                onClick={() => setDeleteId(selectedRequest.id)}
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
        title="Delete Purchase Request"
        message="Are you sure you want to delete this purchase request? This will remove the site material requisition."
        confirmLabel="Delete Request"
        onConfirm={() => {
          if (deleteId) {
            deletePurchaseRequest(deleteId)
            toast.success('Purchase request removed successfully.')
            if (selectedId === deleteId) handleSelectRequest(null)
            setDeleteId(null)
          }
        }}
        onClose={() => setDeleteId(null)}
      />

      {/* Add Purchase Request Modal */}
      <AddPurchaseRequestModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
      />
    </PageFrame>
  )
}
