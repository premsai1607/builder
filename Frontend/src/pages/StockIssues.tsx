import {
  Building2,
  Calendar,
  HardHat,
  IndianRupee,
  Layers,
  LayoutGrid,
  List,
  Package,
  Plus,
  Truck,
  UserCheck,
} from 'lucide-react'
import { useMemo, useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { AddStockIssueModal } from '@/components/modals/AddStockIssueModal'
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
import { formatInr } from '@/lib/format'
import type { StockIssue } from '@/types'

export function StockIssues() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { stockIssues, projects, deleteStockIssue } = useData()

  const [query, setQuery] = useState('')
  const [projectFilter, setProjectFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')
  const [chargeFilter, setChargeFilter] = useState('all')
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table')
  const [selectedIssue, setSelectedIssue] = useState<StockIssue | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<StockIssue | null>(null)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [editingIssue, setEditingIssue] = useState<StockIssue | null>(null)

  // Handle URL param ?open=id
  const openId = searchParams.get('open')
  useEffect(() => {
    if (openId && stockIssues.length) {
      const match = stockIssues.find((si) => si.id === openId)
      if (match) setSelectedIssue(match)
    }
  }, [openId, stockIssues])

  function handleSelectIssue(si: StockIssue) {
    setSelectedIssue(si)
    setSearchParams({ open: si.id })
  }

  function handleCloseDrawer() {
    setSelectedIssue(null)
    setSearchParams({})
  }

  // Filtered issues
  const filtered = useMemo(() => {
    return stockIssues.filter((si) => {
      if (projectFilter !== 'all' && si.projectId !== projectFilter) return false
      if (typeFilter !== 'all' && si.issueType !== typeFilter) return false
      if (chargeFilter !== 'all' && si.chargeableStatus !== chargeFilter) return false
      if (query.trim()) {
        const q = query.toLowerCase()
        const match =
          si.issueCode.toLowerCase().includes(q) ||
          si.itemName.toLowerCase().includes(q) ||
          si.itemCode.toLowerCase().includes(q) ||
          (si.contractorName && si.contractorName.toLowerCase().includes(q)) ||
          si.issuedToPerson.toLowerCase().includes(q) ||
          si.stage.toLowerCase().includes(q) ||
          si.blockOrTower.toLowerCase().includes(q) ||
          si.workOrderRef.toLowerCase().includes(q) ||
          si.authorizedBy.toLowerCase().includes(q)
        if (!match) return false
      }
      return true
    })
  }, [stockIssues, projectFilter, typeFilter, chargeFilter, query])

  // KPI Calculations
  const stats = useMemo(() => {
    const totalCount = stockIssues.length
    const totalValue = stockIssues.reduce((sum, si) => sum + (si.totalCost || 0), 0)
    const chargeableList = stockIssues.filter((si) => si.chargeableStatus === 'Chargeable to Contractor' || si.chargeableStatus === 'Recovery on Excess Consumption')
    const chargeableValue = chargeableList.reduce((sum, si) => sum + (si.totalCost || 0), 0)
    const freeScopeList = stockIssues.filter((si) => si.chargeableStatus === 'Free Issue (Builder Scope)')
    const freeScopeValue = freeScopeList.reduce((sum, si) => sum + (si.totalCost || 0), 0)

    return { totalCount, totalValue, chargeableValue, chargeableCount: chargeableList.length, freeScopeValue, freeScopeCount: freeScopeList.length }
  }, [stockIssues])

  function handleDeleteConfirm() {
    if (!deleteTarget) return
    deleteStockIssue(deleteTarget.id)
    toast.success(`Stock Issue ${deleteTarget.issueCode} deleted and inventory restored.`)
    if (selectedIssue?.id === deleteTarget.id) {
      handleCloseDrawer()
    }
    setDeleteTarget(null)
  }

  return (
    <PageFrame>
      <PageHeader
        title="Stock Issue (Material Consumption / SIV)"
        description="Release materials to contractors, worker gangs, and sub-tasks, monitor construction stage consumption, and deduct site warehouse inventory."
      >
        <div className="flex items-center gap-2">
          <Button
            variant="primary"
            onClick={() => {
              setEditingIssue(null)
              setIsAddModalOpen(true)
            }}
          >
            <Plus size={16} className="mr-1.5" />
            Issue Material
          </Button>
        </div>
      </PageHeader>

      {/* KPI Cards */}
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-border/80 bg-card p-4 shadow-xs">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-medium uppercase tracking-wider">Total Issue Vouchers</span>
            <Package size={18} className="text-primary" />
          </div>
          <p className="mt-2 text-2xl font-bold text-foreground">{stats.totalCount}</p>
          <span className="text-xs text-muted-foreground">Store issue vouchers (SIV)</span>
        </div>

        <div className="rounded-2xl border border-border/80 bg-card p-4 shadow-xs">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-medium uppercase tracking-wider">Total Consumed Value</span>
            <IndianRupee size={18} className="text-primary-dark" />
          </div>
          <p className="mt-2 text-2xl font-bold text-foreground">{formatInr(stats.totalValue)}</p>
          <span className="text-xs text-muted-foreground">Cumulative material cost issued</span>
        </div>

        <div className="rounded-2xl border border-border/80 bg-card p-4 shadow-xs">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-medium uppercase tracking-wider">Contractor Debits</span>
            <HardHat size={18} className="text-amber-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-amber-600 dark:text-amber-400">
            {formatInr(stats.chargeableValue)}
          </p>
          <span className="text-xs text-muted-foreground">{stats.chargeableCount} chargeable vouchers</span>
        </div>

        <div className="rounded-2xl border border-border/80 bg-card p-4 shadow-xs">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-medium uppercase tracking-wider">Builder Scope (Free)</span>
            <Layers size={18} className="text-success" />
          </div>
          <p className="mt-2 text-2xl font-bold text-success">{formatInr(stats.freeScopeValue)}</p>
          <span className="text-xs text-muted-foreground">{stats.freeScopeCount} standard contract issues</span>
        </div>
      </div>

      {/* Filter and View Toolbar */}
      <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-border/80 bg-card p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="w-full sm:w-64">
            <Input
              label=""
              placeholder="Search SIV, item, contractor, stage..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <div className="w-full sm:w-48">
            <Select
              label=""
              value={projectFilter}
              options={[{ value: 'all', label: 'All Project Sites' }, ...projects.map((p) => ({ value: p.id, label: p.name }))]}
              onChange={setProjectFilter}
            />
          </div>

          <div className="w-full sm:w-48">
            <Select
              label=""
              value={typeFilter}
              options={[
                { value: 'all', label: 'All Issue Types' },
                { value: 'Contractor Issue', label: 'Contractor Issue' },
                { value: 'Direct Site Execution', label: 'Direct Site Execution' },
                { value: 'Inter-Site Transfer Outward', label: 'Inter-Site Transfer' },
                { value: 'Plant & Equipment Maintenance', label: 'Plant Maintenance' },
                { value: 'Scrap / Wastage Write-off', label: 'Wastage Write-off' },
              ]}
              onChange={setTypeFilter}
            />
          </div>

          <div className="w-full sm:w-52">
            <Select
              label=""
              value={chargeFilter}
              options={[
                { value: 'all', label: 'All Billing Terms' },
                { value: 'Free Issue (Builder Scope)', label: 'Free Issue (Builder)' },
                { value: 'Chargeable to Contractor', label: 'Chargeable to Contractor' },
                { value: 'Recovery on Excess Consumption', label: 'Excess Recovery' },
              ]}
              onChange={setChargeFilter}
            />
          </div>
        </div>

        <div className="flex items-center gap-1 border-t border-border pt-2 sm:border-t-0 sm:pt-0">
          <button
            type="button"
            onClick={() => setViewMode('table')}
            className={`rounded-lg p-2 transition-colors ${viewMode === 'table' ? 'bg-muted text-foreground' : 'text-muted-foreground hover:bg-muted/50'}`}
            title="Table View"
          >
            <List size={18} />
          </button>
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            className={`rounded-lg p-2 transition-colors ${viewMode === 'grid' ? 'bg-muted text-foreground' : 'text-muted-foreground hover:bg-muted/50'}`}
            title="Grid View"
          >
            <LayoutGrid size={18} />
          </button>
        </div>
      </div>

      {/* Main Content: Table or Grid */}
      {filtered.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title="No stock issue vouchers found"
            description={query || projectFilter !== 'all' || typeFilter !== 'all' || chargeFilter !== 'all' ? 'Try adjusting your search terms or filters.' : 'No materials have been issued from the store yet.'}
            actionLabel="Issue Material from Store"
            onAction={() => {
              setEditingIssue(null)
              setIsAddModalOpen(true)
            }}
          />
        </div>
      ) : viewMode === 'table' ? (
        <div className="mt-6 overflow-hidden rounded-xl border border-border bg-card shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-muted/40 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">SIV Code / Date</th>
                  <th className="px-4 py-3">Material & Qty Issued</th>
                  <th className="px-4 py-3">Recipient / Contractor</th>
                  <th className="px-4 py-3">Stage & Location</th>
                  <th className="px-4 py-3">Cost Valuation</th>
                  <th className="px-4 py-3">Billing Terms</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((si) => (
                  <tr
                    key={si.id}
                    onClick={() => handleSelectIssue(si)}
                    className="cursor-pointer transition-colors hover:bg-muted/30"
                  >
                    <td className="px-4 py-3.5">
                      <div className="font-mono font-semibold text-foreground">{si.issueCode}</div>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Calendar size={12} />
                        {si.issueDate}
                      </div>
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-foreground">
                        {si.issueQuantity} <span className="text-xs font-normal text-muted-foreground">{si.uom}</span>
                      </div>
                      <div className="text-xs font-medium text-foreground truncate max-w-[200px]">{si.itemName}</div>
                      <div className="text-[11px] text-muted-foreground">{si.category}</div>
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="font-medium text-foreground truncate max-w-[180px]">
                        {si.contractorName || si.issuedToPerson}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {si.issuedToPerson} {si.workOrderRef ? `• ${si.workOrderRef}` : ''}
                      </div>
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-1 font-medium text-foreground">
                        <Building2 size={13} className="text-primary shrink-0" />
                        <span className="truncate max-w-[180px]">{si.projectName}</span>
                      </div>
                      <div className="text-xs text-muted-foreground truncate max-w-[180px]">
                        {si.stage} ({si.blockOrTower})
                      </div>
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-foreground">{formatInr(si.totalCost)}</div>
                      <div className="text-xs text-muted-foreground">@ {formatInr(si.unitRate)} / {si.uom}</div>
                    </td>

                    <td className="px-4 py-3.5">
                      <StatusChip status={si.chargeableStatus} />
                    </td>

                    <td className="px-4 py-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                      <RowMenu
                        label={`Actions for ${si.issueCode}`}
                        items={[
                          { label: 'View Details', onSelect: () => handleSelectIssue(si) },
                          {
                            label: 'Edit Allocation',
                            onSelect: () => {
                              setEditingIssue(si)
                              setIsAddModalOpen(true)
                            },
                          },
                          {
                            label: 'Delete Voucher',
                            destructive: true,
                            onSelect: () => setDeleteTarget(si),
                          },
                        ]}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((si) => (
            <div
              key={si.id}
              onClick={() => handleSelectIssue(si)}
              className="cursor-pointer rounded-2xl border border-border/80 bg-card p-4 sm:p-5 shadow-xs transition-all hover:border-primary/40 hover:shadow-md"
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="font-mono text-xs font-bold text-primary">{si.issueCode}</span>
                  <h3 className="mt-1 font-semibold text-foreground line-clamp-1">{si.itemName}</h3>
                </div>
                <StatusChip status={si.chargeableStatus} />
              </div>

              <div className="mt-3 space-y-1.5 text-xs text-muted-foreground">
                <div className="flex items-center gap-1.5">
                  <Building2 size={13} className="text-primary shrink-0" />
                  <span className="truncate">{si.projectName} • {si.blockOrTower}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <HardHat size={13} className="text-muted-foreground shrink-0" />
                  <span className="truncate">{si.contractorName || si.issuedToPerson} ({si.stage})</span>
                </div>
                {si.gatePassNumber && (
                  <div className="flex items-center gap-1.5">
                    <Truck size={13} className="text-muted-foreground shrink-0" />
                    <span>OGP: {si.gatePassNumber}</span>
                  </div>
                )}
              </div>

              <div className="mt-4 flex items-end justify-between border-t border-border pt-3">
                <div>
                  <span className="text-[11px] text-muted-foreground">Issued Quantity</span>
                  <p className="font-bold text-foreground">
                    {si.issueQuantity} {si.uom}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-[11px] text-muted-foreground">Valuation</span>
                  <p className="font-extrabold text-primary-dark">{formatInr(si.totalCost)}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Slide-out Detail Drawer */}
      <DetailDrawer
        open={Boolean(selectedIssue)}
        onClose={handleCloseDrawer}
        title={selectedIssue ? `${selectedIssue.issueCode} • ${selectedIssue.itemName}` : ''}
      >
        {selectedIssue && (
          <div className="space-y-6">
            <p className="-mt-3 text-xs text-muted-foreground">
              {selectedIssue.projectName} • Issued on {selectedIssue.issueDate}
            </p>

            {/* Top Status & Value Banner */}
            <div className="rounded-xl border border-border bg-muted/30 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs text-muted-foreground">Billing Scope</span>
                  <div className="mt-1">
                    <StatusChip status={selectedIssue.chargeableStatus} />
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs text-muted-foreground">Material Valuation</span>
                  <p className="text-xl font-bold text-primary-dark">{formatInr(selectedIssue.totalCost)}</p>
                </div>
              </div>
            </div>

            {/* Section 1: Voucher & Origin Information */}
            <div>
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Issue Voucher & Site Origin
              </h4>
              <div className="rounded-xl border border-border bg-card p-4 space-y-2.5">
                <DetailRow label="SIV Code" value={selectedIssue.issueCode} />
                <DetailRow label="Issue Date" value={selectedIssue.issueDate} />
                <DetailRow label="Issue Type" value={selectedIssue.issueType} />
                <DetailRow label="Origin Site" value={selectedIssue.projectName} />
                {selectedIssue.destinationProjectName && (
                  <DetailRow label="Destination Site" value={selectedIssue.destinationProjectName} />
                )}
                <DetailRow label="Storage Yard / Bay" value={selectedIssue.storageLocation} />
              </div>
            </div>

            {/* Section 2: Material & Live Stock Reduction */}
            <div>
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Material & Inventory Consumption
              </h4>
              <div className="rounded-xl border border-border bg-card p-4 space-y-2.5">
                <DetailRow label="Material Item" value={`${selectedIssue.itemName} (${selectedIssue.itemCode})`} />
                <DetailRow label="Category" value={selectedIssue.category} />
                <DetailRow
                  label="Quantity Dispensed"
                  value={
                    <span className="font-bold text-danger">
                      - {selectedIssue.issueQuantity} {selectedIssue.uom}
                    </span>
                  }
                />
                <DetailRow label="Unit Rate" value={`${formatInr(selectedIssue.unitRate)} / ${selectedIssue.uom}`} />
                <DetailRow label="Total Cost" value={<span className="font-bold text-primary-dark">{formatInr(selectedIssue.totalCost)}</span>} />
                {selectedIssue.theoreticalConsumption != null && (
                  <DetailRow label="Theoretical Drawing Qty" value={`${selectedIssue.theoreticalConsumption} ${selectedIssue.uom}`} />
                )}
              </div>
            </div>

            {/* Section 3: Recipient & Contractor Allocation */}
            <div>
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Recipient & Contract Allocation
              </h4>
              <div className="rounded-xl border border-border bg-card p-4 space-y-2.5">
                <DetailRow label="Issue Type / Target" value={selectedIssue.issueToType} />
                {selectedIssue.contractorName && (
                  <DetailRow label="Contractor" value={selectedIssue.contractorName} />
                )}
                <DetailRow label="Work Order Ref" value={selectedIssue.workOrderRef} />
                <DetailRow label="Issued To Person" value={selectedIssue.issuedToPerson} />
                {selectedIssue.issuedToPhone && (
                  <DetailRow label="Contact Phone" value={selectedIssue.issuedToPhone} />
                )}
              </div>
            </div>

            {/* Section 4: Construction Stage & Location */}
            <div>
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Construction Activity & Location
              </h4>
              <div className="rounded-xl border border-border bg-card p-4 space-y-2.5">
                <DetailRow label="Construction Stage" value={selectedIssue.stage} />
                <DetailRow label="Building Block / Tower" value={selectedIssue.blockOrTower} />
                <DetailRow label="Indent / Requisition Ref" value={selectedIssue.indentRef || 'None'} />
              </div>
            </div>

            {/* Section 5: Authorization & Gate Pass */}
            <div>
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Authorization & Security Pass
              </h4>
              <div className="rounded-xl border border-border bg-card p-4 space-y-2.5">
                <DetailRow
                  label="Authorized By"
                  value={
                    <span className="flex items-center gap-1 font-medium text-foreground">
                      <UserCheck size={14} className="text-primary" />
                      {selectedIssue.authorizedBy}
                    </span>
                  }
                />
                <DetailRow label="Issued By (Storekeeper)" value={selectedIssue.issuedBy} />
                {selectedIssue.gatePassNumber && (
                  <DetailRow label="Outward Gate Pass (OGP)" value={selectedIssue.gatePassNumber} />
                )}
                {selectedIssue.remarks && (
                  <div className="pt-2">
                    <span className="text-xs text-muted-foreground">Voucher Remarks:</span>
                    <p className="mt-1 rounded-lg bg-muted/40 p-2 text-xs text-foreground">{selectedIssue.remarks}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
              <Button
                variant="danger"
                onClick={() => setDeleteTarget(selectedIssue)}
              >
                Delete Voucher
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  setEditingIssue(selectedIssue)
                  setIsAddModalOpen(true)
                }}
              >
                Edit Allocation
              </Button>
            </div>
          </div>
        )}
      </DetailDrawer>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete Stock Issue ${deleteTarget?.issueCode}?`}
        message={`Are you sure you want to delete this issue voucher for ${deleteTarget?.itemName}? Reversing this issue will restore +${deleteTarget?.issueQuantity} ${deleteTarget?.uom} back to central store inventory.`}
        confirmLabel="Delete & Restore Inventory"
        onConfirm={handleDeleteConfirm}
        onClose={() => setDeleteTarget(null)}
      />
      <Fab
        label="Stock issue"
        onClick={() => {
          setEditingIssue(null)
          setIsAddModalOpen(true)
        }}
      />

      {/* Add / Update Stock Issue Modal */}
      <AddStockIssueModal
        open={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false)
          setEditingIssue(null)
        }}
        existing={editingIssue}
      />
    </PageFrame>
  )
}
