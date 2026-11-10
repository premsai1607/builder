import {
  Building2,
  Calendar,
  CheckCircle2,
  IndianRupee,
  LayoutGrid,
  List,
  Package,
  Plus,
  ShieldAlert,
  ShieldCheck,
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
import { formatInr } from '@/lib/format'
import type { StockEntry } from '@/types'
import { AddStockEntryModal } from '@/components/modals/AddStockEntryModal'

export function StockEntries() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const { stockEntries, projects, deleteStockEntry } = useData()

  const [query, setQuery] = useState('')
  const [projectFilter, setProjectFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState<string>('all')
  const [qcFilter, setQcFilter] = useState<string>('all')
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table')
  const [selectedEntry, setSelectedEntry] = useState<StockEntry | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<StockEntry | null>(null)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)

  // Handle URL param ?open=id
  const openId = searchParams.get('open')
  useEffect(() => {
    if (openId && stockEntries.length) {
      const match = stockEntries.find((se) => se.id === openId)
      if (match) setSelectedEntry(match)
    }
  }, [openId, stockEntries])

  function handleSelectEntry(se: StockEntry) {
    setSelectedEntry(se)
    setSearchParams({ open: se.id })
  }

  function handleCloseDrawer() {
    setSelectedEntry(null)
    setSearchParams({})
  }

  // Filtered entries
  const filtered = useMemo(() => {
    return stockEntries.filter((se) => {
      if (projectFilter !== 'all' && se.projectId !== projectFilter) return false
      if (typeFilter !== 'all' && se.entryType !== typeFilter) return false
      if (qcFilter !== 'all' && se.qualityCheckStatus !== qcFilter) return false
      if (query.trim()) {
        const q = query.toLowerCase()
        const match =
          se.entryCode.toLowerCase().includes(q) ||
          se.itemName.toLowerCase().includes(q) ||
          se.itemCode.toLowerCase().includes(q) ||
          se.supplierName.toLowerCase().includes(q) ||
          se.challanNumber.toLowerCase().includes(q) ||
          se.invoiceNumber.toLowerCase().includes(q) ||
          se.vehicleNumber.toLowerCase().includes(q) ||
          se.receivedBy.toLowerCase().includes(q)
        if (!match) return false
      }
      return true
    })
  }, [stockEntries, projectFilter, typeFilter, qcFilter, query])

  // KPI Calculations
  const stats = useMemo(() => {
    const totalCount = stockEntries.length
    const totalValue = stockEntries.reduce((sum, se) => sum + (se.totalAmount || 0), 0)
    const passedCount = stockEntries.filter((se) => se.qualityCheckStatus === 'Passed / Accepted').length
    const deviationOrRejected = stockEntries.filter(
      (se) => se.qualityCheckStatus === 'Accepted with Deviation' || se.qualityCheckStatus === 'Rejected',
    ).length
    const passedPct = totalCount > 0 ? Math.round((passedCount / totalCount) * 100) : 0
    return { totalCount, totalValue, passedCount, passedPct, deviationOrRejected }
  }, [stockEntries])

  function handleDeleteConfirm() {
    if (!deleteTarget) return
    deleteStockEntry(deleteTarget.id)
    toast.success(`Stock Entry ${deleteTarget.entryCode} deleted and inventory adjusted.`)
    if (selectedEntry?.id === deleteTarget.id) {
      handleCloseDrawer()
    }
    setDeleteTarget(null)
  }

  return (
    <PageFrame>
      <PageHeader
        title="Stock Entry (Material Inward / GRN)"
        description="Record physical material receipts at project sites, verify vendor challans against received stock, inspect quality, and update live site inventory."
      >
        <div className="flex items-center gap-2">
          <Button variant="primary" onClick={() => setIsAddModalOpen(true)}>
            <Plus size={16} className="mr-1.5" />
            Record Stock Entry
          </Button>
        </div>
      </PageHeader>

      {/* KPI Cards */}
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-border/80 bg-card p-4 shadow-xs">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-medium uppercase tracking-wider">Total Inward GRNs</span>
            <Package size={18} className="text-primary" />
          </div>
          <p className="mt-2 text-2xl font-bold text-foreground">{stats.totalCount}</p>
          <span className="text-xs text-muted-foreground">Goods Receipt Notes on file</span>
        </div>

        <div className="rounded-2xl border border-border/80 bg-card p-4 shadow-xs">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-medium uppercase tracking-wider">Total Inward Value</span>
            <IndianRupee size={18} className="text-emerald-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-foreground">{formatInr(stats.totalValue)}</p>
          <span className="text-xs text-muted-foreground">Cumulative landed material cost</span>
        </div>

        <div className="rounded-2xl border border-border/80 bg-card p-4 shadow-xs">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-medium uppercase tracking-wider">Quality Passed</span>
            <ShieldCheck size={18} className="text-success" />
          </div>
          <p className="mt-2 text-2xl font-bold text-success">
            {stats.passedCount} <span className="text-sm font-normal text-muted-foreground">({stats.passedPct}%)</span>
          </p>
          <span className="text-xs text-muted-foreground">100% verified material lots</span>
        </div>

        <div className="rounded-2xl border border-border/80 bg-card p-4 shadow-xs">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-medium uppercase tracking-wider">QC Deviations / Alerts</span>
            <ShieldAlert size={18} className="text-warning" />
          </div>
          <p className="mt-2 text-2xl font-bold text-warning">{stats.deviationOrRejected}</p>
          <span className="text-xs text-muted-foreground">Transit damaged or rejected lots</span>
        </div>
      </div>

      {/* Filter and View toolbar */}
      <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-border/80 bg-card p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="w-full sm:w-64">
            <Input
              label=""
              placeholder="Search GRN, item, vendor, vehicle..."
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

          <div className="w-full sm:w-44">
            <Select
              label=""
              value={typeFilter}
              options={[
                { value: 'all', label: 'All Entry Types' },
                { value: 'Purchase Receipt', label: 'Purchase Receipt' },
                { value: 'Site Transfer Inward', label: 'Site Transfer' },
                { value: 'Opening Stock', label: 'Opening Stock' },
                { value: 'Contractor Return', label: 'Contractor Return' },
              ]}
              onChange={setTypeFilter}
            />
          </div>

          <div className="w-full sm:w-48">
            <Select
              label=""
              value={qcFilter}
              options={[
                { value: 'all', label: 'All QC Statuses' },
                { value: 'Passed / Accepted', label: 'Passed / Accepted' },
                { value: 'Accepted with Deviation', label: 'Accepted with Deviation' },
                { value: 'Under Inspection', label: 'Under Inspection' },
                { value: 'Rejected', label: 'Rejected' },
              ]}
              onChange={setQcFilter}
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
            title="No stock entries found"
            description={query || projectFilter !== 'all' || typeFilter !== 'all' || qcFilter !== 'all' ? 'Try adjusting your filters or search keywords.' : 'No material goods receipt notes recorded yet.'}
            actionLabel="Record New Stock Entry"
            onAction={() => setIsAddModalOpen(true)}
          />
        </div>
      ) : viewMode === 'table' ? (
        <div className="mt-6 overflow-hidden rounded-xl border border-border bg-card shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-muted/40 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">GRN Code / Date</th>
                  <th className="px-4 py-3">Material Item</th>
                  <th className="px-4 py-3">Project Site & Yard</th>
                  <th className="px-4 py-3">Vendor & Challan</th>
                  <th className="px-4 py-3">Accepted Qty</th>
                  <th className="px-4 py-3">Total Value</th>
                  <th className="px-4 py-3">QC Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((se) => (
                  <tr
                    key={se.id}
                    onClick={() => handleSelectEntry(se)}
                    className="cursor-pointer transition-colors hover:bg-muted/30"
                  >
                    <td className="px-4 py-3.5">
                      <div className="font-mono font-semibold text-foreground">{se.entryCode}</div>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Calendar size={12} />
                        {se.entryDate}
                      </div>
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="font-medium text-foreground">{se.itemName}</div>
                      <div className="text-xs text-muted-foreground">{se.itemCode} • {se.category}</div>
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-1 font-medium text-foreground">
                        <Building2 size={13} className="text-primary" />
                        {se.projectName}
                      </div>
                      <div className="text-xs text-muted-foreground truncate max-w-[180px]">{se.storageLocation}</div>
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="font-medium text-foreground truncate max-w-[180px]">{se.supplierName}</div>
                      <div className="text-xs text-muted-foreground">
                        Challan: <span className="font-mono">{se.challanNumber}</span>
                      </div>
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-foreground">
                        {se.acceptedQuantity} <span className="text-xs font-normal text-muted-foreground">{se.uom}</span>
                      </div>
                      {se.rejectedQuantity > 0 ? (
                        <span className="text-[11px] font-medium text-danger">
                          ({se.rejectedQuantity} {se.uom} damaged)
                        </span>
                      ) : (
                        <span className="text-[11px] text-muted-foreground">100% matched</span>
                      )}
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-foreground">{formatInr(se.totalAmount)}</div>
                      <div className="text-xs text-muted-foreground">@ {formatInr(se.unitRate)} / {se.uom}</div>
                    </td>

                    <td className="px-4 py-3.5">
                      <StatusChip status={se.qualityCheckStatus} />
                    </td>

                    <td className="px-4 py-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                      <RowMenu
                        label={`Actions for ${se.entryCode}`}
                        items={[
                          { label: 'View Details', onSelect: () => handleSelectEntry(se) },
                          { label: 'Edit Entry', onSelect: () => navigate(`/stock-entries/${se.id}`) },
                          {
                            label: 'Delete Entry',
                            destructive: true,
                            onSelect: () => setDeleteTarget(se),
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
          {filtered.map((se) => (
            <div
              key={se.id}
              onClick={() => handleSelectEntry(se)}
              className="cursor-pointer rounded-2xl border border-border/80 bg-card p-4 sm:p-5 shadow-xs transition-all hover:border-primary/40 hover:shadow-md"
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="font-mono text-xs font-bold text-primary">{se.entryCode}</span>
                  <h3 className="mt-1 font-semibold text-foreground line-clamp-1">{se.itemName}</h3>
                </div>
                <StatusChip status={se.qualityCheckStatus} />
              </div>

              <div className="mt-3 space-y-1.5 text-xs text-muted-foreground">
                <div className="flex items-center gap-1.5">
                  <Building2 size={13} className="text-primary shrink-0" />
                  <span className="truncate">{se.projectName} • {se.storageLocation}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Truck size={13} className="text-muted-foreground shrink-0" />
                  <span className="truncate">{se.supplierName} (DC: {se.challanNumber})</span>
                </div>
                {se.vehicleNumber && (
                  <div className="flex items-center gap-1.5">
                    <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] text-foreground">
                      {se.vehicleNumber}
                    </span>
                    {se.gatePassNumber && <span>IGP: {se.gatePassNumber}</span>}
                  </div>
                )}
              </div>

              <div className="mt-4 flex items-end justify-between border-t border-border pt-3">
                <div>
                  <span className="text-[11px] text-muted-foreground">Accepted Inward</span>
                  <p className="font-bold text-foreground">
                    {se.acceptedQuantity} {se.uom}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-[11px] text-muted-foreground">Total Landed</span>
                  <p className="font-extrabold text-primary-dark">{formatInr(se.totalAmount)}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Slide-out Detail Drawer */}
      <DetailDrawer
        open={Boolean(selectedEntry)}
        onClose={handleCloseDrawer}
        title={selectedEntry ? `${selectedEntry.entryCode} • ${selectedEntry.itemName}` : ''}
      >
        {selectedEntry && (
          <div className="space-y-6">
            <p className="-mt-3 text-xs text-muted-foreground">
              {selectedEntry.projectName} • Received on {selectedEntry.entryDate}
            </p>

            {/* Top Status & Value banner */}
            <div className="rounded-xl border border-border bg-muted/30 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs text-muted-foreground">Quality Check Status</span>
                  <div className="mt-1">
                    <StatusChip status={selectedEntry.qualityCheckStatus} />
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs text-muted-foreground">Total Inward Value</span>
                  <p className="text-xl font-bold text-primary-dark">{formatInr(selectedEntry.totalAmount)}</p>
                </div>
              </div>
            </div>

            {/* Section 1: Inward Receipt Details */}
            <div>
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Receipt & Site Information
              </h4>
              <div className="rounded-xl border border-border bg-card p-4 space-y-2.5">
                <DetailRow label="GRN Code" value={selectedEntry.entryCode} />
                <DetailRow label="Receipt Date" value={selectedEntry.entryDate} />
                <DetailRow label="Entry Type" value={selectedEntry.entryType} />
                <DetailRow label="Project Site" value={selectedEntry.projectName} />
                <DetailRow label="Storage Yard / Location" value={selectedEntry.storageLocation} />
              </div>
            </div>

            {/* Section 2: Material & Valuation */}
            <div>
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Material & Cost Valuation
              </h4>
              <div className="rounded-xl border border-border bg-card p-4 space-y-2.5">
                {selectedEntry.itemsList && selectedEntry.itemsList.length > 0 ? (
                  <div>
                    <div className="space-y-2 mb-3">
                      {selectedEntry.itemsList.map((item, idx) => (
                        <div key={idx} className="flex items-center justify-between py-1.5 border-b border-border/40 last:border-b-0 text-xs">
                          <div>
                            <p className="font-medium text-foreground">{item.itemName}</p>
                            <p className="text-[11px] text-muted-foreground">{item.quantity} qty × {formatInr(item.pricePerUnit)}</p>
                          </div>
                          <span className="font-semibold text-primary-dark">{formatInr(item.total)}</span>
                        </div>
                      ))}
                    </div>
                    <div className="border-t border-border pt-2">
                      <DetailRow label="Total Bill Amount" value={<span className="font-bold text-primary-dark">{formatInr(selectedEntry.totalAmount)}</span>} />
                    </div>
                  </div>
                ) : (
                  <>
                    <DetailRow label="Material Item" value={`${selectedEntry.itemName} (${selectedEntry.itemCode})`} />
                    <DetailRow label="Category" value={selectedEntry.category} />
                    <DetailRow label="Challan Dispatched Qty" value={`${selectedEntry.challanQuantity} ${selectedEntry.uom}`} />
                    <DetailRow label="Physical Received Qty" value={`${selectedEntry.receivedQuantity} ${selectedEntry.uom}`} />
                    <DetailRow label="Rejected / Damaged Qty" value={`${selectedEntry.rejectedQuantity} ${selectedEntry.uom}`} />
                    <DetailRow
                      label="Net Accepted Qty"
                      value={
                        <span className="font-bold text-success">
                          {selectedEntry.acceptedQuantity} {selectedEntry.uom}
                        </span>
                      }
                    />
                    <DetailRow label="Unit Rate" value={`${formatInr(selectedEntry.unitRate)} / ${selectedEntry.uom}`} />
                    <DetailRow label="GST Tax" value={`${selectedEntry.taxPercent}% (${formatInr(selectedEntry.taxAmount)})`} />
                    <DetailRow label="Total Landed Value" value={<span className="font-bold text-primary-dark">{formatInr(selectedEntry.totalAmount)}</span>} />
                  </>
                )}
              </div>
            </div>

            {/* Section 3: Vendor & Challan */}
            <div>
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Supplier & Delivery Documentation
              </h4>
              <div className="rounded-xl border border-border bg-card p-4 space-y-2.5">
                <DetailRow label="Supplier" value={selectedEntry.supplierName} />
                <DetailRow label="PO / Indent Ref" value={selectedEntry.purchaseOrderRef || 'None'} />
                <DetailRow label="Delivery Challan No." value={selectedEntry.challanNumber} />
                <DetailRow label="Challan Date" value={selectedEntry.challanDate} />
                <DetailRow label="Supplier Invoice No." value={selectedEntry.invoiceNumber || 'Pending'} />
                <DetailRow label="Invoice Date" value={selectedEntry.invoiceDate} />
              </div>
            </div>

            {/* Section 4: Logistics & Gate Pass */}
            <div>
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Logistics & Security Inward
              </h4>
              <div className="rounded-xl border border-border bg-card p-4 space-y-2.5">
                <DetailRow label="Vehicle No." value={selectedEntry.vehicleNumber || 'Unspecified'} />
                <DetailRow label="Driver Name" value={selectedEntry.driverName ? `${selectedEntry.driverName} (${selectedEntry.driverPhone || 'N/A'})` : 'N/A'} />
                <DetailRow label="Inward Gate Pass (IGP)" value={selectedEntry.gatePassNumber || 'N/A'} />
              </div>
            </div>

            {/* Section 5: Quality Check & Sign-off */}
            <div>
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Quality Verification & Sign-off
              </h4>
              <div className="rounded-xl border border-border bg-card p-4 space-y-2.5">
                <DetailRow label="QC Status" value={<StatusChip status={selectedEntry.qualityCheckStatus} />} />
                <DetailRow
                  label="Test Certificate (MTC)"
                  value={
                    selectedEntry.testCertificateAttached ? (
                      <span className="flex items-center gap-1 font-medium text-success">
                        <CheckCircle2 size={14} /> Attached & Verified
                      </span>
                    ) : (
                      <span className="text-muted-foreground">Not Attached</span>
                    )
                  }
                />
                <DetailRow label="QC Inspected By" value={selectedEntry.inspectedBy} />
                <DetailRow label="Received By" value={selectedEntry.receivedBy} />
                {selectedEntry.remarks && (
                  <div className="pt-2">
                    <span className="text-xs text-muted-foreground">Site & Inspection Remarks:</span>
                    <p className="mt-1 rounded-lg bg-muted/40 p-2 text-xs text-foreground">{selectedEntry.remarks}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
              <Button
                variant="danger"
                onClick={() => setDeleteTarget(selectedEntry)}
              >
                Delete Entry
              </Button>
              <Button
                variant="primary"
                onClick={() => navigate(`/stock-entries/${selectedEntry.id}`)}
              >
                Edit Entry
              </Button>
            </div>
          </div>
        )}
      </DetailDrawer>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete Stock Entry ${deleteTarget?.entryCode}?`}
        message={`Are you sure you want to delete this stock entry for ${deleteTarget?.itemName}? Reversing this entry will reduce central inventory by -${deleteTarget?.acceptedQuantity} ${deleteTarget?.uom}.`}
        confirmLabel="Delete & Reverse Inventory"
        onConfirm={handleDeleteConfirm}
        onClose={() => setDeleteTarget(null)}
      />
      <Fab label="Stock entry" onClick={() => setIsAddModalOpen(true)} />

      {/* Add Stock Entry Modal */}
      <AddStockEntryModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
      />
    </PageFrame>
  )
}
