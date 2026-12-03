import { ArrowLeft, ArrowRight, Check } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ErrorState, PageFrame } from '@/components/ui/empty-state'
import { Input, StepProgress, TextArea } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { useAuth } from '@/context/AuthContext'
import { useData } from '@/context/DataContext'
import { peekItemCode } from '@/lib/db'
import { formatInr } from '@/lib/format'
import { tenantApi } from '@/services/tenantApi'
import type { ItemCategory, ItemStatus, ItemUom } from '@/types'

type Draft = {
  name: string
  category: ItemCategory
  uom: ItemUom
  standardRate: string
  currentStock: string
  reorderLevel: string
  hsnCode: string
  gstRate: string
  supplierId: string
  storageLocation: string
  status: ItemStatus
  specifications: string
  notes: string
}

const emptyDraft: Draft = {
  name: '',
  category: 'Cement & Concrete',
  uom: 'Bags',
  standardRate: '',
  currentStock: '0',
  reorderLevel: '50',
  hsnCode: '',
  gstRate: '18',
  supplierId: '',
  storageLocation: 'Central Warehouse Shed #1',
  status: 'In Stock',
  specifications: '',
  notes: '',
}

const categoryOptions: { value: ItemCategory; label: string }[] = [
  { value: 'Cement & Concrete', label: 'Cement & Concrete (OPC / PPC / RMC)' },
  { value: 'Structural Steel & Rebars', label: 'Structural Steel & TMT Rebars' },
  { value: 'Aggregates & Sand', label: 'Aggregates & Manufactured Sand' },
  { value: 'Masonry & Blocks', label: 'Masonry & AAC / Flyash Blocks' },
  { value: 'Plumbing & Piping', label: 'Plumbing & Drainage Piping' },
  { value: 'Electrical & Wiring', label: 'Electrical Cables & Switchgear' },
  { value: 'Paints & Surface Finish', label: 'Paints, Putty & Waterproofing' },
  { value: 'Flooring & Tiles', label: 'Flooring, Tiles & Natural Stone' },
  { value: 'Hardware & Fasteners', label: 'Hardware, Fasteners & Fixtures' },
  { value: 'Timber & Shuttering', label: 'Plywood & Shuttering Materials' },
]

const uomOptions: { value: ItemUom; label: string }[] = [
  { value: 'Bags', label: 'Bags (50 kg Cement)' },
  { value: 'MT', label: 'MT (Metric Tonnes - Steel / Cement)' },
  { value: 'CFT', label: 'CFT (Cubic Feet - Sand / Aggregates)' },
  { value: 'Cum', label: 'Cum (Cubic Metres - Concrete)' },
  { value: 'Nos', label: 'Nos / Pieces (Blocks, Pipes, Units)' },
  { value: 'Bundles', label: 'Bundles' },
  { value: 'Litres', label: 'Litres (Paints, Chemicals)' },
  { value: 'Sqft', label: 'Sqft (Tiles, Granite, Glass)' },
  { value: 'Kg', label: 'Kg (Kilograms)' },
]

const gstOptions = [
  { value: '0', label: '0% (Exempted)' },
  { value: '5', label: '5% (Sand, Aggregates)' },
  { value: '12', label: '12% (AAC Blocks, Bricks)' },
  { value: '18', label: '18% (Steel, Paints, Pipes, Cables)' },
  { value: '28', label: '28% (Cement)' },
]

const statusOptions: { value: ItemStatus; label: string }[] = [
  { value: 'In Stock', label: 'In Stock (Healthy Inventory)' },
  { value: 'Low Stock', label: 'Low Stock (Below Reorder Point)' },
  { value: 'Out of Stock', label: 'Out of Stock (Zero Inventory)' },
  { value: 'Discontinued', label: 'Discontinued / Phased Out' },
]

export function ItemForm() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const { isTenantUser, tenantSlug, tenantToken } = useAuth()
  const { items, suppliers, addItem, updateItem } = useData()

  const existing = isTenantUser ? undefined : (id ? items.find((i) => i.id === id) : undefined)
  const [draft, setDraft] = useState<Draft>(() => {
    if (existing) {
      return {
        name: existing.name,
        category: existing.category,
        uom: existing.uom,
        standardRate: String(existing.standardRate || ''),
        currentStock: String(existing.currentStock ?? '0'),
        reorderLevel: String(existing.reorderLevel ?? '50'),
        hsnCode: existing.hsnCode || '',
        gstRate: String(existing.gstRate ?? '18'),
        supplierId: existing.supplierId || '',
        storageLocation: existing.storageLocation || '',
        status: existing.status,
        specifications: existing.specifications || '',
        notes: existing.notes || '',
      }
    }
    return emptyDraft
  })
  const [touched, setTouched] = useState(false)
  const [step, setStep] = useState<1 | 2>(1)
  const [loadingRecord, setLoadingRecord] = useState(Boolean(isEdit && isTenantUser))
  const [loadError, setLoadError] = useState(false)

  useEffect(() => {
    if (!isEdit || !isTenantUser || !id || !tenantSlug || !tenantToken) return
    let cancelled = false
    setLoadingRecord(true)
    setLoadError(false)
    tenantApi
      .getItem(tenantSlug, tenantToken, id)
      .then((item) => {
        if (cancelled) return
        setDraft({
          ...emptyDraft,
          name: item.name || '',
          uom: (item.stockUnit as ItemUom) || 'Bags',
          reorderLevel: String(item.reorderLevel ?? '50'),
          specifications: item.description || '',
          standardRate: '1',
        })
      })
      .catch(() => {
        if (!cancelled) setLoadError(true)
      })
      .finally(() => {
        if (!cancelled) setLoadingRecord(false)
      })
    return () => {
      cancelled = true
    }
  }, [id, isEdit, isTenantUser, tenantSlug, tenantToken])

  if (isEdit && loadingRecord) {
    return (
      <PageFrame>
        <div className="rounded-xl bg-card p-6 border border-border shadow-card text-sm text-muted-foreground">
          Loading item...
        </div>
      </PageFrame>
    )
  }

  if (isEdit && (isTenantUser ? loadError : !existing)) {
    return (
      <PageFrame>
        <ErrorState
          title="Item not found"
          description="The material item you are trying to edit does not exist or may have been removed."
          onRetry={() => navigate('/items')}
        />
      </PageFrame>
    )
  }

  const numericRate = Number(draft.standardRate) || 0
  const numericStock = Number(draft.currentStock) || 0
  const numericReorder = Number(draft.reorderLevel) || 0
  const totalStockValue = numericStock * numericRate

  const errors = {
    name: !draft.name.trim() ? 'Item / material name is required.' : null,
    standardRate: !numericRate || numericRate <= 0 ? 'Please enter a valid standard rate per unit.' : null,
    currentStock: numericStock < 0 ? 'Stock quantity cannot be negative.' : null,
    reorderLevel: numericReorder < 0 ? 'Reorder level cannot be negative.' : null,
  }

  const show = (field: keyof typeof errors) => (touched ? errors[field] : null)

  async function save() {
    setTouched(true)
    if (Object.values(errors).some(Boolean)) {
      toast.error('Please resolve the highlighted form errors.')
      return
    }

    if (isTenantUser) {
      try {
        const apiPayload = {
          name: draft.name.trim(),
          stockUnit: draft.uom,
          reorderLevel: numericReorder,
          description: draft.specifications.trim() || draft.notes.trim() || undefined,
        }
        if (id) {
          await tenantApi.updateItem(tenantSlug ?? undefined, tenantToken ?? undefined, id, apiPayload)
          toast.success(`Item "${draft.name}" updated successfully.`)
        } else {
          await tenantApi.createItem(tenantSlug ?? undefined, tenantToken ?? undefined, apiPayload)
          toast.success(`Item "${draft.name}" added to material catalog.`)
        }
        navigate('/items')
      } catch (err: any) {
        toast.error(err.message || 'Failed to save item')
      }
      return
    }

    const assignedSupplier = suppliers.find((s) => s.id === draft.supplierId)
    // Auto status determination if user didn't explicitly override
    let resolvedStatus: ItemStatus = draft.status
    if (numericStock === 0) {
      resolvedStatus = 'Out of Stock'
    } else if (numericStock <= numericReorder) {
      resolvedStatus = 'Low Stock'
    } else if (draft.status !== 'Discontinued') {
      resolvedStatus = 'In Stock'
    }

    const payload = {
      name: draft.name.trim(),
      category: draft.category,
      uom: draft.uom,
      standardRate: numericRate,
      currentStock: numericStock,
      reorderLevel: numericReorder,
      hsnCode: draft.hsnCode.trim(),
      gstRate: Number(draft.gstRate) || 18,
      supplierId: draft.supplierId,
      supplierName: assignedSupplier ? assignedSupplier.vendorName : 'General Market / Open PO',
      storageLocation: draft.storageLocation.trim(),
      status: resolvedStatus,
      specifications: draft.specifications.trim(),
      notes: draft.notes.trim(),
    }

    if (existing) {
      updateItem(existing.id, payload)
      toast.success(`Item ${draft.name} updated successfully.`)
    } else {
      addItem(payload)
      toast.success(`Item ${draft.name} added to inventory catalog.`)
    }

    navigate('/items')
  }

  const supplierOptions = [
    { value: '', label: 'General Market / Open Tender' },
    ...suppliers.map((s) => ({ value: s.id, label: `${s.vendorName} (${s.category})` })),
  ]

  function nextStep() {
    setTouched(true)
    if (errors.name || errors.standardRate || errors.currentStock) return
    setTouched(false)
    setStep(2)
  }

  const codePreview = existing ? existing.itemCode : peekItemCode()

  return (
    <PageFrame>
      <div className="mx-auto max-w-xl space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => (step === 2 ? setStep(1) : navigate('/items'))}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-foreground transition hover:bg-muted active:scale-95 cursor-pointer"
              aria-label="Back"
            >
              <ArrowLeft size={16} />
            </button>
            <h1 className="text-base sm:text-lg font-semibold tracking-tight text-foreground">
              {isEdit ? `Edit Material (${codePreview})` : 'Add Inventory Material'}
            </h1>
          </div>
          <span className="rounded-md bg-primary-soft px-2.5 py-1 font-mono text-xs font-medium text-primary">
            {codePreview}
          </span>
        </div>

        <StepProgress
          currentStep={step}
          totalSteps={2}
          stepTitle={step === 1 ? 'Material & pricing' : 'Tax, supplier & specs'}
        />

        {step === 1 && (
          <div className="rounded-xl border border-border bg-card p-5 shadow-xs space-y-4">
            <Input
              label="Item / Material Name"
              placeholder="e.g. UltraTech OPC 53 Grade Cement (50kg Bag)"
              value={draft.name}
              onChange={(e) => setDraft((prev) => ({ ...prev, name: e.target.value }))}
              error={show('name')}
              required
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <Select
                label="Material Category"
                value={draft.category}
                onChange={(val) => setDraft((prev) => ({ ...prev, category: val as ItemCategory }))}
                options={categoryOptions}
              />

              <Select
                label="Unit of Measurement (UOM)"
                value={draft.uom}
                onChange={(val) => setDraft((prev) => ({ ...prev, uom: val as ItemUom }))}
                options={uomOptions}
              />

              <Input
                label={`Estimated Rate per ${draft.uom} (₹)`}
                placeholder="e.g. 385"
                value={draft.standardRate}
                onChange={(e) => setDraft((prev) => ({ ...prev, standardRate: e.target.value }))}
                error={show('standardRate')}
                type="number"
                min={0}
                required
              />

              <Input
                label={`Current Stock (${draft.uom})`}
                placeholder="e.g. 850"
                value={draft.currentStock}
                onChange={(e) => setDraft((prev) => ({ ...prev, currentStock: e.target.value }))}
                error={show('currentStock')}
                type="number"
                min={0}
              />

              <Input
                label={`Minimum Reorder (${draft.uom})`}
                placeholder="e.g. 300"
                value={draft.reorderLevel}
                onChange={(e) => setDraft((prev) => ({ ...prev, reorderLevel: e.target.value }))}
                error={show('reorderLevel')}
                type="number"
                min={0}
              />

              <Select
                label="Stock Status"
                value={draft.status}
                onChange={(val) => setDraft((prev) => ({ ...prev, status: val as ItemStatus }))}
                options={statusOptions}
              />
            </div>

            <div className="rounded-lg border border-border bg-muted/40 p-3 flex items-center justify-between text-xs">
              <span className="text-muted-foreground font-medium">Holding Value</span>
              <span className="font-bold text-foreground">{formatInr(totalStockValue)}</span>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="rounded-xl border border-border bg-card p-5 shadow-xs space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="HSN / SAC Code"
                placeholder="e.g. 25232910"
                value={draft.hsnCode}
                onChange={(e) => setDraft((prev) => ({ ...prev, hsnCode: e.target.value }))}
              />

              <Select
                label="Applicable GST Rate (%)"
                value={draft.gstRate}
                onChange={(val) => setDraft((prev) => ({ ...prev, gstRate: val }))}
                options={gstOptions}
              />

              <Select
                label="Default / Preferred Supplier"
                value={draft.supplierId}
                onChange={(val) => setDraft((prev) => ({ ...prev, supplierId: val }))}
                options={supplierOptions}
              />

              <Input
                label="Storage Yard / Shed Location"
                placeholder="e.g. Central Warehouse Shed #2"
                value={draft.storageLocation}
                onChange={(e) => setDraft((prev) => ({ ...prev, storageLocation: e.target.value }))}
              />
            </div>

            <TextArea
              label="Technical Specifications"
              placeholder="e.g. IS 12269:2013 compliant..."
              value={draft.specifications}
              onChange={(e) => setDraft((prev) => ({ ...prev, specifications: e.target.value }))}
              rows={2}
            />

            <TextArea
              label="Handling & Safety Notes"
              placeholder="e.g. Keep elevated on wooden pallets..."
              value={draft.notes}
              onChange={(e) => setDraft((prev) => ({ ...prev, notes: e.target.value }))}
              rows={2}
            />
          </div>
        )}

        <div className="sticky bottom-0 z-20 -mx-4 -mb-4 mt-6 flex items-center gap-3 border-t border-border bg-card/95 px-4 py-3 backdrop-blur-md">
          {step === 1 ? (
            <>
              <button
                type="button"
                onClick={() => navigate('/items')}
                className="flex-1 h-11 rounded-xl border border-border bg-card font-medium text-xs sm:text-sm text-foreground transition hover:bg-muted active:scale-95 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={nextStep}
                className="flex-2 h-11 flex items-center justify-center gap-2 rounded-xl bg-primary px-5 font-medium text-xs sm:text-sm text-primary-foreground shadow-xs transition hover:opacity-90 active:scale-95 cursor-pointer"
              >
                <span>Continue</span>
                <ArrowRight size={16} />
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="flex-1 h-11 rounded-xl border border-border bg-card font-medium text-xs sm:text-sm text-foreground transition hover:bg-muted active:scale-95 cursor-pointer"
              >
                Back
              </button>
              <button
                type="button"
                onClick={save}
                className="flex-2 h-11 flex items-center justify-center gap-2 rounded-xl bg-primary px-5 font-medium text-xs sm:text-sm text-primary-foreground shadow-xs transition hover:opacity-90 active:scale-95 cursor-pointer"
              >
                <span>{isEdit ? 'Update Item' : 'Add to Catalog'}</span>
                <Check size={16} />
              </button>
            </>
          )}
        </div>
      </div>
    </PageFrame>
  )
}
