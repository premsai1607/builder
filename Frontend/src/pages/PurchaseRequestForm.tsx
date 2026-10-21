import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { ErrorState, PageFrame } from '@/components/ui/empty-state'
import { DateField, Input, TextArea } from '@/components/ui/input'
import { PageHeader } from '@/components/ui/page-header'
import { Select } from '@/components/ui/select'
import { useData } from '@/context/DataContext'
import { peekPurchaseRequestCode } from '@/lib/db'
import { formatInr } from '@/lib/format'
import type { PurchaseRequestPriority, PurchaseRequestStatus } from '@/types'

type Draft = {
  projectId: string
  requestedBy: string
  requestDate: string
  requiredByDate: string
  priority: PurchaseRequestPriority
  itemId: string
  itemName: string
  uom: string
  quantity: string
  estimatedRate: string
  purpose: string
  suggestedSupplierId: string
  deliveryLocation: string
  status: PurchaseRequestStatus
  remarks: string
}

const emptyDraft: Draft = {
  projectId: '',
  requestedBy: '',
  requestDate: new Date().toISOString().slice(0, 10),
  requiredByDate: new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10),
  priority: 'High',
  itemId: '',
  itemName: '',
  uom: 'Nos',
  quantity: '',
  estimatedRate: '',
  purpose: '',
  suggestedSupplierId: '',
  deliveryLocation: '',
  status: 'Pending Approval',
  remarks: '',
}

const priorityOptions: { value: PurchaseRequestPriority; label: string }[] = [
  { value: 'Urgent', label: 'Urgent (Pour / Casting within 24-48 hrs)' },
  { value: 'High', label: 'High Priority (Next 3-5 days schedule)' },
  { value: 'Medium', label: 'Medium (Standard 7-10 days procurement)' },
  { value: 'Low', label: 'Low (Buffer / advance replenishment)' },
]

const statusOptions: { value: PurchaseRequestStatus; label: string }[] = [
  { value: 'Pending Approval', label: 'Pending Approval (Awaiting PM Review)' },
  { value: 'Approved', label: 'Approved (Approved for PO)' },
  { value: 'PO Issued', label: 'PO Issued (Order placed with vendor)' },
  { value: 'Partially Received', label: 'Partially Received' },
  { value: 'Completed', label: 'Completed (Fully Received at Site)' },
  { value: 'Rejected', label: 'Rejected / Deferred' },
]

export function PurchaseRequestForm() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const { purchaseRequests, projects, items, suppliers, addPurchaseRequest, updatePurchaseRequest } = useData()

  const existing = id ? purchaseRequests.find((p) => p.id === id) : undefined
  const [draft, setDraft] = useState<Draft>(() => {
    if (existing) {
      return {
        projectId: existing.projectId || '',
        requestedBy: existing.requestedBy || '',
        requestDate: existing.requestDate || '',
        requiredByDate: existing.requiredByDate || '',
        priority: existing.priority,
        itemId: existing.itemId || '',
        itemName: existing.itemName || '',
        uom: existing.uom || 'Nos',
        quantity: String(existing.quantity || ''),
        estimatedRate: String(existing.estimatedRate || ''),
        purpose: existing.purpose || '',
        suggestedSupplierId: existing.suggestedSupplierId || '',
        deliveryLocation: existing.deliveryLocation || '',
        status: existing.status,
        remarks: existing.remarks || '',
      }
    }
    return emptyDraft
  })
  const [touched, setTouched] = useState(false)

  // Auto-fill Item properties when an item is selected from catalog
  function handleItemChange(selectedItemId: string) {
    const selectedItem = items.find((i) => i.id === selectedItemId)
    if (selectedItem) {
      setDraft((prev) => ({
        ...prev,
        itemId: selectedItem.id,
        itemName: selectedItem.name,
        uom: selectedItem.uom,
        estimatedRate: String(selectedItem.standardRate || ''),
        suggestedSupplierId: selectedItem.supplierId || prev.suggestedSupplierId,
      }))
    } else {
      setDraft((prev) => ({ ...prev, itemId: selectedItemId }))
    }
  }

  // Auto-fill delivery location from project site address
  useEffect(() => {
    if (!existing && draft.projectId) {
      const proj = projects.find((p) => p.id === draft.projectId)
      if (proj && !draft.deliveryLocation) {
        setDraft((prev) => ({ ...prev, deliveryLocation: `${proj.name} - Site Store & Unloading Bay` }))
      }
    }
  }, [draft.projectId, existing, projects, draft.deliveryLocation])

  if (isEdit && !existing) {
    return (
      <PageFrame>
        <ErrorState
          title="Purchase request not found"
          description="The site material requisition you are trying to view does not exist or may have been deleted."
          onRetry={() => navigate('/purchase-requests')}
        />
      </PageFrame>
    )
  }

  const numericQty = Number(draft.quantity) || 0
  const numericRate = Number(draft.estimatedRate) || 0
  const totalCost = numericQty * numericRate

  const errors = {
    projectId: !draft.projectId ? 'Please select a construction project site.' : null,
    requestedBy: !draft.requestedBy.trim() ? 'Engineer / incharge name is required.' : null,
    itemName: !draft.itemName.trim() ? 'Material item name is required.' : null,
    quantity: !numericQty || numericQty <= 0 ? 'Please enter a valid requested quantity.' : null,
    estimatedRate: !numericRate || numericRate <= 0 ? 'Please enter a valid estimated unit rate.' : null,
    requiredByDate: !draft.requiredByDate ? 'Delivery target date is required.' : null,
    purpose: !draft.purpose.trim() ? 'Purpose or stage of construction is required.' : null,
  }

  const show = (field: keyof typeof errors) => (touched ? errors[field] : null)

  function save() {
    setTouched(true)
    if (Object.values(errors).some(Boolean)) {
      toast.error('Please resolve the highlighted form errors.')
      return
    }

    const assignedProject = projects.find((p) => p.id === draft.projectId)
    const suggestedSupplier = suppliers.find((s) => s.id === draft.suggestedSupplierId)

    const payload = {
      projectId: draft.projectId,
      projectName: assignedProject ? assignedProject.name : 'Unassigned',
      requestedBy: draft.requestedBy.trim(),
      requestDate: draft.requestDate,
      requiredByDate: draft.requiredByDate,
      priority: draft.priority,
      itemId: draft.itemId,
      itemName: draft.itemName.trim(),
      uom: draft.uom,
      quantity: numericQty,
      estimatedRate: numericRate,
      estimatedCost: totalCost,
      purpose: draft.purpose.trim(),
      suggestedSupplierId: draft.suggestedSupplierId,
      suggestedSupplierName: suggestedSupplier ? suggestedSupplier.vendorName : 'Open Market / To be decided',
      deliveryLocation: draft.deliveryLocation.trim(),
      status: draft.status,
      remarks: draft.remarks.trim(),
    }

    if (existing) {
      updatePurchaseRequest(existing.id, payload)
      toast.success(`Purchase request ${existing.requestCode} updated successfully.`)
    } else {
      addPurchaseRequest(payload)
      toast.success(`Purchase request created for ${draft.itemName}.`)
    }

    navigate('/purchase-requests')
  }

  const projectOptions = [
    { value: '', label: 'Select Project Site' },
    ...projects.map((p) => ({ value: p.id, label: `${p.name} (${p.status})` })),
  ]

  const itemOptions = [
    { value: '', label: 'Select from Catalog or Type Below' },
    ...items.map((i) => ({ value: i.id, label: `${i.name} [Stock: ${i.currentStock} ${i.uom}]` })),
  ]

  const supplierOptions = [
    { value: '', label: 'Open Market / To be decided by procurement' },
    ...suppliers.map((s) => ({ value: s.id, label: `${s.vendorName} (${s.category})` })),
  ]

  const codePreview = existing ? existing.requestCode : peekPurchaseRequestCode()

  return (
    <PageFrame>
      <PageHeader
        title={isEdit ? `Edit Purchase Request • ${codePreview}` : 'Create Site Purchase Request'}
        description={`Request Code: ${codePreview} • Raise site material indent, schedule deliveries, and track PM approvals`}
      >
        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={() => navigate('/purchase-requests')}>
            Cancel
          </Button>
          <Button onClick={save}>
            {isEdit ? 'Update Request' : 'Submit Request'}
          </Button>
        </div>
      </PageHeader>

      <div className="mx-auto mt-6 max-w-4xl space-y-6">
        {/* Section 1: Project Site & Requisitioner */}
        <section className="rounded-xl border border-border bg-card p-6 shadow-xs">
          <h2 className="text-base font-semibold text-foreground">Site & Requisition Details</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Construction project site requiring materials, site incharge, timeline, and urgency.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Select
              label="Construction Project Site"
              value={draft.projectId}
              onChange={(val) => setDraft((prev) => ({ ...prev, projectId: val }))}
              options={projectOptions}
              error={show('projectId')}
              required
            />

            <Input
              label="Requested By (Site Engineer / Storekeeper)"
              placeholder="e.g. Rajesh Varma (Site Engineer)"
              value={draft.requestedBy}
              onChange={(e) => setDraft((prev) => ({ ...prev, requestedBy: e.target.value }))}
              error={show('requestedBy')}
              required
            />

            <DateField
              label="Indent Request Date"
              value={draft.requestDate}
              onChange={(val) => setDraft((prev) => ({ ...prev, requestDate: val }))}
              required
            />

            <DateField
              label="Required By (Delivery Target Date)"
              value={draft.requiredByDate}
              onChange={(val) => setDraft((prev) => ({ ...prev, requiredByDate: val }))}
              error={show('requiredByDate')}
              required
            />

            <Select
              label="Urgency / Priority Level"
              value={draft.priority}
              onChange={(val) => setDraft((prev) => ({ ...prev, priority: val as PurchaseRequestPriority }))}
              options={priorityOptions}
            />

            <Select
              label="Approval Status"
              value={draft.status}
              onChange={(val) => setDraft((prev) => ({ ...prev, status: val as PurchaseRequestStatus }))}
              options={statusOptions}
            />
          </div>
        </section>

        {/* Section 2: Material & Estimated Cost */}
        <section className="rounded-xl border border-border bg-card p-6 shadow-xs">
          <h2 className="text-base font-semibold text-foreground">Material Item & Required Quantities</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Pick from current materials catalog or enter ad-hoc site requirements.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Select
                label="Pick from Materials Catalog"
                value={draft.itemId}
                onChange={handleItemChange}
                options={itemOptions}
              />
            </div>

            <div className="sm:col-span-2">
              <Input
                label="Material / Item Name"
                placeholder="e.g. UltraTech OPC 53 Grade Cement (50kg Bag)"
                value={draft.itemName}
                onChange={(e) => setDraft((prev) => ({ ...prev, itemName: e.target.value }))}
                error={show('itemName')}
                required
              />
            </div>

            <Input
              label="Quantity Required"
              placeholder="e.g. 400"
              value={draft.quantity}
              onChange={(e) => setDraft((prev) => ({ ...prev, quantity: e.target.value }))}
              error={show('quantity')}
              type="number"
              min={1}
              required
            />

            <Input
              label="Unit of Measurement (UOM)"
              placeholder="e.g. Bags, MT, CFT, Nos"
              value={draft.uom}
              onChange={(e) => setDraft((prev) => ({ ...prev, uom: e.target.value }))}
              required
            />

            <div>
              <Input
                label={`Estimated Rate per ${draft.uom || 'Unit'} (₹)`}
                placeholder="e.g. 385"
                value={draft.estimatedRate}
                onChange={(e) => setDraft((prev) => ({ ...prev, estimatedRate: e.target.value }))}
                error={show('estimatedRate')}
                type="number"
                min={0}
                required
              />
            </div>

            {/* Calculated Estimated Indent Budget Banner */}
            <div className="rounded-lg border border-border bg-muted/40 p-4">
              <span className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">
                Estimated Total Indent Cost
              </span>
              <div className="text-2xl font-bold text-foreground">
                {formatInr(totalCost)}
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {numericQty} {draft.uom} @ {formatInr(numericRate)} each
              </p>
            </div>
          </div>
        </section>

        {/* Section 3: Purpose & Logistics */}
        <section className="rounded-xl border border-border bg-card p-6 shadow-xs">
          <h2 className="text-base font-semibold text-foreground">Purpose of Indent & Delivery Logistics</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Stage of construction, specific slab or floor casting, and site delivery unloading bay.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Input
                label="Construction Stage / Purpose of Material"
                placeholder="e.g. Tower A 8th Floor Roof Slab Casting (M30 Mix)"
                value={draft.purpose}
                onChange={(e) => setDraft((prev) => ({ ...prev, purpose: e.target.value }))}
                error={show('purpose')}
                required
              />
            </div>

            <Select
              label="Suggested / Preferred Vendor"
              value={draft.suggestedSupplierId}
              onChange={(val) => setDraft((prev) => ({ ...prev, suggestedSupplierId: val }))}
              options={supplierOptions}
            />

            <Input
              label="Site Delivery & Unloading Point"
              placeholder="e.g. Tower A Unloading Staging Yard"
              value={draft.deliveryLocation}
              onChange={(e) => setDraft((prev) => ({ ...prev, deliveryLocation: e.target.value }))}
            />

            <div className="sm:col-span-2">
              <TextArea
                label="Engineer Remarks & Justification Notes"
                placeholder="e.g. Batch test certificates mandatory at gate, concrete pour scheduled for Saturday morning..."
                value={draft.remarks}
                onChange={(e) => setDraft((prev) => ({ ...prev, remarks: e.target.value }))}
                rows={3}
              />
            </div>
          </div>
        </section>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
          <Button type="button" variant="secondary" onClick={() => navigate('/purchase-requests')}>
            Cancel
          </Button>
          <Button type="button" onClick={save}>
            {isEdit ? 'Update Request' : 'Submit Purchase Request'}
          </Button>
        </div>
      </div>
    </PageFrame>
  )
}
