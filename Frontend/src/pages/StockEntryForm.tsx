import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { ErrorState, PageFrame } from '@/components/ui/empty-state'
import { DateField, Input, TextArea } from '@/components/ui/input'
import { PageHeader } from '@/components/ui/page-header'
import { Select } from '@/components/ui/select'
import { useData } from '@/context/DataContext'
import { peekStockEntryCode } from '@/lib/db'
import { formatInr } from '@/lib/format'
import type { QualityCheckStatus, StockEntryType } from '@/types'

type Draft = {
  entryDate: string
  entryType: StockEntryType
  projectId: string
  storageLocation: string
  supplierId: string
  supplierName: string
  purchaseOrderRef: string
  challanNumber: string
  challanDate: string
  invoiceNumber: string
  invoiceDate: string
  vehicleNumber: string
  driverName: string
  driverPhone: string
  gatePassNumber: string
  itemId: string
  itemName: string
  itemCode: string
  category: string
  uom: string
  challanQuantity: string
  receivedQuantity: string
  rejectedQuantity: string
  unitRate: string
  taxPercent: string
  qualityCheckStatus: QualityCheckStatus
  testCertificateAttached: boolean
  inspectedBy: string
  receivedBy: string
  remarks: string
}

const ENTRY_TYPE_OPTIONS: { value: StockEntryType; label: string }[] = [
  { value: 'Purchase Receipt', label: 'Purchase Receipt (Vendor / Supplier)' },
  { value: 'Site Transfer Inward', label: 'Site Transfer Inward (Inter-Site)' },
  { value: 'Opening Stock', label: 'Opening Stock / Initial Balance' },
  { value: 'Contractor Return', label: 'Contractor Return (Surplus Material)' },
]

const QC_STATUS_OPTIONS: { value: QualityCheckStatus; label: string }[] = [
  { value: 'Passed / Accepted', label: 'Passed / Accepted (100% Quality Verified)' },
  { value: 'Accepted with Deviation', label: 'Accepted with Deviation / Minor Issues' },
  { value: 'Under Inspection', label: 'Under Inspection / Lab Testing Pending' },
  { value: 'Rejected', label: 'Rejected / Returned to Vendor' },
]

const GST_RATE_OPTIONS = [
  { value: '0', label: '0% (Exempt / Sand / Aggregates)' },
  { value: '5', label: '5% (Bricks / Stone / Freight)' },
  { value: '12', label: '12% (Pipes / Hardware)' },
  { value: '18', label: '18% (Steel Rebars / Electrical / Paint)' },
  { value: '28', label: '28% (OPC / PPC Cement)' },
]

export function StockEntryForm() {
  const { id } = useParams<{ id: string }>()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const {
    stockEntries,
    items,
    projects,
    suppliers,
    addStockEntry,
    updateStockEntry,
  } = useData()

  const [code, setCode] = useState(() => (isEdit ? '' : peekStockEntryCode()))
  const [draft, setDraft] = useState<Draft>(() => {
    const today = new Date().toISOString().slice(0, 10)
    return {
      entryDate: today,
      entryType: 'Purchase Receipt',
      projectId: projects[0]?.id || '',
      storageLocation: 'Central Site Godown - Bay 1',
      supplierId: suppliers[0]?.id || '',
      supplierName: suppliers[0]?.vendorName || '',
      purchaseOrderRef: '',
      challanNumber: '',
      challanDate: today,
      invoiceNumber: '',
      invoiceDate: today,
      vehicleNumber: '',
      driverName: '',
      driverPhone: '',
      gatePassNumber: '',
      itemId: items[0]?.id || '',
      itemName: items[0]?.name || '',
      itemCode: items[0]?.itemCode || '',
      category: items[0]?.category || '',
      uom: items[0]?.uom || 'Nos',
      challanQuantity: '100',
      receivedQuantity: '100',
      rejectedQuantity: '0',
      unitRate: String(items[0]?.standardRate || 0),
      taxPercent: String(items[0]?.gstRate ?? 18),
      qualityCheckStatus: 'Passed / Accepted',
      testCertificateAttached: true,
      inspectedBy: 'Arun Verma (QC Site Engineer)',
      receivedBy: 'Suresh Babu (Storekeeper)',
      remarks: '',
    }
  })

  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (isEdit && id) {
      const existing = stockEntries.find((se) => se.id === id)
      if (existing) {
        setCode(existing.entryCode)
        setDraft({
          entryDate: existing.entryDate,
          entryType: existing.entryType,
          projectId: existing.projectId,
          storageLocation: existing.storageLocation,
          supplierId: existing.supplierId,
          supplierName: existing.supplierName,
          purchaseOrderRef: existing.purchaseOrderRef,
          challanNumber: existing.challanNumber,
          challanDate: existing.challanDate,
          invoiceNumber: existing.invoiceNumber,
          invoiceDate: existing.invoiceDate,
          vehicleNumber: existing.vehicleNumber,
          driverName: existing.driverName,
          driverPhone: existing.driverPhone,
          gatePassNumber: existing.gatePassNumber,
          itemId: existing.itemId,
          itemName: existing.itemName,
          itemCode: existing.itemCode,
          category: existing.category,
          uom: existing.uom,
          challanQuantity: String(existing.challanQuantity),
          receivedQuantity: String(existing.receivedQuantity),
          rejectedQuantity: String(existing.rejectedQuantity),
          unitRate: String(existing.unitRate),
          taxPercent: String(existing.taxPercent),
          qualityCheckStatus: existing.qualityCheckStatus,
          testCertificateAttached: existing.testCertificateAttached,
          inspectedBy: existing.inspectedBy,
          receivedBy: existing.receivedBy,
          remarks: existing.remarks,
        })
      }
    }
  }, [id, isEdit, stockEntries])

  // Computed values
  const challanQtyNum = Number(draft.challanQuantity) || 0
  const receivedQtyNum = Number(draft.receivedQuantity) || 0
  const rejectedQtyNum = Number(draft.rejectedQuantity) || 0
  const acceptedQtyNum = Math.max(0, receivedQtyNum - rejectedQtyNum)
  const unitRateNum = Number(draft.unitRate) || 0
  const taxPercentNum = Number(draft.taxPercent) || 0
  const baseAmount = acceptedQtyNum * unitRateNum
  const taxAmount = (baseAmount * taxPercentNum) / 100
  const totalAmount = baseAmount + taxAmount

  // Handle item change: auto-fill item details
  function handleItemChange(itemId: string) {
    const selected = items.find((i) => i.id === itemId)
    if (!selected) {
      setDraft((prev) => ({ ...prev, itemId }))
      return
    }
    setDraft((prev) => ({
      ...prev,
      itemId: selected.id,
      itemName: selected.name,
      itemCode: selected.itemCode,
      category: selected.category,
      uom: selected.uom,
      unitRate: String(selected.standardRate),
      taxPercent: String(selected.gstRate ?? 18),
      supplierId: selected.supplierId || prev.supplierId,
      supplierName: selected.supplierName || prev.supplierName,
      storageLocation: selected.storageLocation || prev.storageLocation,
    }))
  }

  // Handle supplier change: auto-fill supplier name
  function handleSupplierChange(supplierId: string) {
    const selected = suppliers.find((s) => s.id === supplierId)
    setDraft((prev) => ({
      ...prev,
      supplierId,
      supplierName: selected ? selected.vendorName : '',
    }))
  }

  function validate() {
    const next: Record<string, string> = {}
    if (!draft.projectId) next.projectId = 'Project site is required'
    if (!draft.itemId) next.itemId = 'Material item is required'
    if (!draft.receivedQuantity || Number(draft.receivedQuantity) <= 0) {
      next.receivedQuantity = 'Received quantity must be greater than 0'
    }
    if (rejectedQtyNum > receivedQtyNum) {
      next.rejectedQuantity = 'Rejected quantity cannot exceed received quantity'
    }
    if (!draft.receivedBy.trim()) {
      next.receivedBy = 'Storekeeper / Received by is required'
    }
    if (!draft.challanNumber.trim()) {
      next.challanNumber = 'Delivery challan number is required'
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!validate()) {
      toast.error('Please check required fields in the form.')
      return
    }

    const selectedProject = projects.find((p) => p.id === draft.projectId)
    const projectName = selectedProject ? selectedProject.name : 'Unassigned Site'

    const payload = {
      entryDate: draft.entryDate,
      entryType: draft.entryType,
      projectId: draft.projectId,
      projectName,
      storageLocation: draft.storageLocation.trim() || 'Central Site Godown',
      supplierId: draft.supplierId,
      supplierName: draft.supplierName.trim() || 'Direct Procurement',
      purchaseOrderRef: draft.purchaseOrderRef.trim() || 'PO-DIRECT',
      challanNumber: draft.challanNumber.trim(),
      challanDate: draft.challanDate,
      invoiceNumber: draft.invoiceNumber.trim() || draft.challanNumber.trim(),
      invoiceDate: draft.invoiceDate,
      vehicleNumber: draft.vehicleNumber.trim().toUpperCase(),
      driverName: draft.driverName.trim(),
      driverPhone: draft.driverPhone.trim(),
      gatePassNumber: draft.gatePassNumber.trim() || 'IGP-SITE',
      itemId: draft.itemId,
      itemName: draft.itemName,
      itemCode: draft.itemCode,
      category: draft.category,
      uom: draft.uom,
      challanQuantity: challanQtyNum,
      receivedQuantity: receivedQtyNum,
      rejectedQuantity: rejectedQtyNum,
      acceptedQuantity: acceptedQtyNum,
      unitRate: unitRateNum,
      taxPercent: taxPercentNum,
      taxAmount: Math.round(taxAmount * 100) / 100,
      totalAmount: Math.round(totalAmount * 100) / 100,
      qualityCheckStatus: draft.qualityCheckStatus,
      testCertificateAttached: draft.testCertificateAttached,
      inspectedBy: draft.inspectedBy.trim() || 'Site QC Engineer',
      receivedBy: draft.receivedBy.trim(),
      remarks: draft.remarks.trim(),
    }

    if (isEdit && id) {
      updateStockEntry(id, payload)
      toast.success(`Stock Entry ${code} updated successfully.`)
    } else {
      const created = addStockEntry(payload)
      toast.success(`Stock Entry ${created.entryCode} recorded! Stock incremented by +${acceptedQtyNum} ${draft.uom}.`)
    }
    navigate('/stock-entries')
  }

  if (isEdit && id && !stockEntries.some((se) => se.id === id)) {
    return (
      <PageFrame>
        <ErrorState
          title="Stock entry not found"
          description="The requested material receipt (GRN) does not exist or has been removed."
          onRetry={() => navigate('/stock-entries')}
        />
      </PageFrame>
    )
  }

  return (
    <PageFrame>
      <PageHeader
        title={isEdit ? `Edit Stock Entry (${code})` : 'New Stock Entry (Goods Receipt Note)'}
        description="Record physical arrival of construction materials, verify challan vs received quantities, conduct site QC inspection, and increment inventory."
      >
        <Button variant="secondary" onClick={() => navigate('/stock-entries')}>
          Cancel
        </Button>
        <Button variant="primary" onClick={handleSubmit}>
          {isEdit ? 'Save Changes' : 'Record Stock Entry'}
        </Button>
      </PageHeader>

      <form onSubmit={handleSubmit} className="mt-6 space-y-6">
        {/* Section 1: Entry & Site Header */}
        <div className="rounded-xl border border-border bg-card p-6 shadow-card">
          <div className="mb-4 border-b border-border pb-3">
            <h2 className="text-base font-semibold text-foreground">1. Receipt & Site Destination</h2>
            <p className="text-xs text-muted-foreground">Entry code, receipt date, project site, and receiving warehouse or stacking yard.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Input
              label="GRN / Entry Code"
              value={code}
              readOnly
              className="bg-muted text-muted-foreground font-mono"
            />
            <DateField
              label="Receipt Date *"
              value={draft.entryDate}
              onChange={(val) => setDraft((p) => ({ ...p, entryDate: val }))}
              required
            />
            <Select
              label="Entry Type *"
              value={draft.entryType}
              options={ENTRY_TYPE_OPTIONS}
              onChange={(val) => setDraft((p) => ({ ...p, entryType: val as StockEntryType }))}
            />
            <Select
              label="Receiving Project Site *"
              value={draft.projectId}
              options={projects.map((p) => ({ value: p.id, label: p.name }))}
              onChange={(val) => setDraft((p) => ({ ...p, projectId: val }))}
              error={errors.projectId}
            />
          </div>
          <div className="mt-4">
            <Input
              label="Site Storage / Stacking Yard Location"
              placeholder="e.g. Central Warehouse Shed #2, Bay A, or Steel Stacking Yard Rack 4"
              value={draft.storageLocation}
              onChange={(e) => setDraft((p) => ({ ...p, storageLocation: e.target.value }))}
            />
          </div>
        </div>

        {/* Section 2: Supplier, Purchase Order & Invoices */}
        <div className="rounded-xl border border-border bg-card p-6 shadow-card">
          <div className="mb-4 border-b border-border pb-3">
            <h2 className="text-base font-semibold text-foreground">2. Supplier & Dispatch Documentation</h2>
            <p className="text-xs text-muted-foreground">Vendor info, purchase order reference, delivery challan, and supplier invoice details.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Select
              label="Supplier / Vendor"
              value={draft.supplierId}
              options={suppliers.map((s) => ({ value: s.id, label: `${s.vendorName} (${s.supplierCode})` }))}
              onChange={handleSupplierChange}
            />
            <Input
              label="PO / Indent Reference"
              placeholder="e.g. PO-2026-0012 or PR-2026-0001"
              value={draft.purchaseOrderRef}
              onChange={(e) => setDraft((p) => ({ ...p, purchaseOrderRef: e.target.value }))}
            />
            <Input
              label="Delivery Challan No. (DC) *"
              placeholder="e.g. DC-UT-88412"
              value={draft.challanNumber}
              onChange={(e) => setDraft((p) => ({ ...p, challanNumber: e.target.value }))}
              error={errors.challanNumber}
              required
            />
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <DateField
              label="Challan Date"
              value={draft.challanDate}
              onChange={(val) => setDraft((p) => ({ ...p, challanDate: val }))}
            />
            <Input
              label="Supplier Invoice No."
              placeholder="e.g. INV-2026-4412"
              value={draft.invoiceNumber}
              onChange={(e) => setDraft((p) => ({ ...p, invoiceNumber: e.target.value }))}
            />
            <DateField
              label="Invoice Date"
              value={draft.invoiceDate}
              onChange={(val) => setDraft((p) => ({ ...p, invoiceDate: val }))}
            />
          </div>
        </div>

        {/* Section 3: Logistics & Gate Pass */}
        <div className="rounded-xl border border-border bg-card p-6 shadow-card">
          <div className="mb-4 border-b border-border pb-3">
            <h2 className="text-base font-semibold text-foreground">3. Transporter Logistics & Site Gate Pass</h2>
            <p className="text-xs text-muted-foreground">Vehicle registration, driver details, and security inward gate pass.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Input
              label="Vehicle / Truck Registration No."
              placeholder="e.g. TS-09-UB-4491"
              value={draft.vehicleNumber}
              onChange={(e) => setDraft((p) => ({ ...p, vehicleNumber: e.target.value }))}
            />
            <Input
              label="Driver Name"
              placeholder="e.g. Ramesh Yadav"
              value={draft.driverName}
              onChange={(e) => setDraft((p) => ({ ...p, driverName: e.target.value }))}
            />
            <Input
              label="Driver Mobile Number"
              placeholder="e.g. 9848123450"
              value={draft.driverPhone}
              onChange={(e) => setDraft((p) => ({ ...p, driverPhone: e.target.value }))}
            />
            <Input
              label="Security Gate Pass No. (IGP)"
              placeholder="e.g. IGP-2026-0104"
              value={draft.gatePassNumber}
              onChange={(e) => setDraft((p) => ({ ...p, gatePassNumber: e.target.value }))}
            />
          </div>
        </div>

        {/* Section 4: Material Item & Quantities */}
        <div className="rounded-xl border border-border bg-card p-6 shadow-card">
          <div className="mb-4 border-b border-border pb-3">
            <h2 className="text-base font-semibold text-foreground">4. Material Inward, Quantities & Valuation</h2>
            <p className="text-xs text-muted-foreground">Select material from catalog, enter challan vs physical received quantities, and specify rate/taxes.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="lg:col-span-2">
              <Select
                label="Material Item (Master Catalog) *"
                value={draft.itemId}
                options={items.map((i) => ({ value: i.id, label: `${i.name} (${i.itemCode}) • ${i.category}` }))}
                onChange={handleItemChange}
                error={errors.itemId}
              />
            </div>
            <Input
              label="Unit of Measurement (UOM)"
              value={draft.uom}
              readOnly
              className="bg-muted text-muted-foreground"
            />
            <Input
              label="Unit Rate (₹ per UOM) *"
              type="number"
              min="0"
              step="any"
              value={draft.unitRate}
              onChange={(e) => setDraft((p) => ({ ...p, unitRate: e.target.value }))}
            />
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Input
              label="Challan Dispatched Qty"
              type="number"
              min="0"
              step="any"
              placeholder="Quantity on challan"
              value={draft.challanQuantity}
              onChange={(e) => setDraft((p) => ({ ...p, challanQuantity: e.target.value }))}
            />
            <Input
              label="Actual Received Qty *"
              type="number"
              min="0"
              step="any"
              placeholder="Quantity unloaded"
              value={draft.receivedQuantity}
              onChange={(e) => setDraft((p) => ({ ...p, receivedQuantity: e.target.value }))}
              error={errors.receivedQuantity}
              required
            />
            <Input
              label="Damaged / Rejected Qty"
              type="number"
              min="0"
              step="any"
              placeholder="Torn/damaged/rejected"
              value={draft.rejectedQuantity}
              onChange={(e) => setDraft((p) => ({ ...p, rejectedQuantity: e.target.value }))}
              error={errors.rejectedQuantity}
            />
            <Input
              label="Net Accepted Qty (Auto)"
              type="number"
              readOnly
              value={String(acceptedQtyNum)}
              className="bg-muted font-bold text-success"
            />
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Select
              label="GST Tax Rate (%)"
              value={draft.taxPercent}
              options={GST_RATE_OPTIONS}
              onChange={(val) => setDraft((p) => ({ ...p, taxPercent: val }))}
            />
          </div>

          {/* Financial Calculation Summary Card */}
          <div className="mt-5 rounded-lg border border-primary/20 bg-primary-soft/30 p-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <span className="text-xs text-muted-foreground">Net Accepted Value (Excl. Tax)</span>
                <p className="text-lg font-bold text-foreground">{formatInr(baseAmount)}</p>
                <span className="text-xs text-muted-foreground">{acceptedQtyNum} {draft.uom} @ {formatInr(unitRateNum)}</span>
              </div>
              <div>
                <span className="text-xs text-muted-foreground">GST Tax ({taxPercentNum}%)</span>
                <p className="text-lg font-bold text-foreground">{formatInr(taxAmount)}</p>
                <span className="text-xs text-muted-foreground">Input tax credit eligible</span>
              </div>
              <div>
                <span className="text-xs text-muted-foreground">Total Landed Inward Value</span>
                <p className="text-xl font-extrabold text-primary-dark">{formatInr(totalAmount)}</p>
                <span className="text-xs font-medium text-success">
                  + {acceptedQtyNum} {draft.uom} will be added to live stock
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Section 5: Quality Check (QC) & Verification */}
        <div className="rounded-xl border border-border bg-card p-6 shadow-card">
          <div className="mb-4 border-b border-border pb-3">
            <h2 className="text-base font-semibold text-foreground">5. Quality Inspection (QC) & Site Sign-off</h2>
            <p className="text-xs text-muted-foreground">Quality acceptance status, test certificate verification, inspector and storekeeper sign-off.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Select
              label="Quality Inspection Status *"
              value={draft.qualityCheckStatus}
              options={QC_STATUS_OPTIONS}
              onChange={(val) => setDraft((p) => ({ ...p, qualityCheckStatus: val as QualityCheckStatus }))}
            />
            <Input
              label="QC Inspected By (Site Engineer)"
              placeholder="e.g. Arun Verma (QC Site Engineer)"
              value={draft.inspectedBy}
              onChange={(e) => setDraft((p) => ({ ...p, inspectedBy: e.target.value }))}
            />
            <Input
              label="Storekeeper / Received By *"
              placeholder="e.g. Suresh Babu (Storekeeper)"
              value={draft.receivedBy}
              onChange={(e) => setDraft((p) => ({ ...p, receivedBy: e.target.value }))}
              error={errors.receivedBy}
              required
            />
          </div>

          <div className="mt-4 flex items-center gap-3">
            <input
              type="checkbox"
              id="testCertCheckbox"
              checked={draft.testCertificateAttached}
              onChange={(e) => setDraft((p) => ({ ...p, testCertificateAttached: e.target.checked }))}
              className="size-4 rounded border-border text-primary focus:ring-primary"
            />
            <label htmlFor="testCertCheckbox" className="text-sm font-medium text-foreground cursor-pointer">
              Mill Test Certificate (MTC) / Manufacturer Lab Test Report Attached & Verified
            </label>
          </div>

          <div className="mt-4">
            <TextArea
              label="Inspection Remarks / Batch & Heat Numbers / Stacking Notes"
              placeholder="e.g. Heat #HT-9921 matched with bar embossing. 4 bags damaged in transit; supplier informed. Balance stacked on elevated pallets."
              rows={3}
              value={draft.remarks}
              onChange={(e) => setDraft((p) => ({ ...p, remarks: e.target.value }))}
            />
          </div>
        </div>

        {/* Actions bar */}
        <div className="flex items-center justify-end gap-3 pt-4">
          <Button variant="secondary" onClick={() => navigate('/stock-entries')}>
            Cancel
          </Button>
          <Button variant="primary" type="submit">
            {isEdit ? 'Save Changes' : 'Record Stock Entry'}
          </Button>
        </div>
      </form>
    </PageFrame>
  )
}
