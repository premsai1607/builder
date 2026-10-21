import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { ErrorState, PageFrame } from '@/components/ui/empty-state'
import { Input, TextArea } from '@/components/ui/input'
import { PageHeader } from '@/components/ui/page-header'
import { Select } from '@/components/ui/select'
import { useData } from '@/context/DataContext'
import { peekItemCode } from '@/lib/db'
import { formatInr } from '@/lib/format'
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
  const { items, suppliers, addItem, updateItem } = useData()

  const existing = id ? items.find((i) => i.id === id) : undefined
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

  if (isEdit && !existing) {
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

  function save() {
    setTouched(true)
    if (Object.values(errors).some(Boolean)) {
      toast.error('Please resolve the highlighted form errors.')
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

  const codePreview = existing ? existing.itemCode : peekItemCode()

  return (
    <PageFrame>
      <PageHeader
        title={isEdit ? `Edit Material • ${draft.name || 'Item'}` : 'Add New Inventory Material'}
        description={`Item Code: ${codePreview} • Catalog construction materials, unit prices, safety stock, and suppliers`}
      >
        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={() => navigate('/items')}>
            Cancel
          </Button>
          <Button onClick={save}>
            {isEdit ? 'Update Item' : 'Add to Catalog'}
          </Button>
        </div>
      </PageHeader>

      <div className="mx-auto mt-6 max-w-4xl space-y-6">
        {/* Section 1: Item Identification & Unit */}
        <section className="rounded-xl border border-border bg-card p-6 shadow-xs">
          <h2 className="text-base font-semibold text-foreground">Material Identification & Unit of Measure</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Standard commercial name, material category, and base purchasing unit.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Input
                label="Item / Material Name"
                placeholder="e.g. UltraTech OPC 53 Grade Cement (50kg Bag)"
                value={draft.name}
                onChange={(e) => setDraft((prev) => ({ ...prev, name: e.target.value }))}
                error={show('name')}
                required
              />
            </div>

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
          </div>
        </section>

        {/* Section 2: Valuation & Stock Levels */}
        <section className="rounded-xl border border-border bg-card p-6 shadow-xs">
          <h2 className="text-base font-semibold text-foreground">Pricing & Inventory Levels</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Standard purchase rate, current quantities on hand, safety reorder thresholds, and live valuation.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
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
              {numericRate > 0 && (
                <p className="mt-1 text-xs font-medium text-primary">
                  {formatInr(numericRate)} / {draft.uom}
                </p>
              )}
            </div>

            <div>
              <Input
                label={`Current Stock on Hand (${draft.uom})`}
                placeholder="e.g. 850"
                value={draft.currentStock}
                onChange={(e) => setDraft((prev) => ({ ...prev, currentStock: e.target.value }))}
                error={show('currentStock')}
                type="number"
                min={0}
              />
            </div>

            <div>
              <Input
                label={`Minimum Reorder Threshold (${draft.uom})`}
                placeholder="e.g. 300"
                value={draft.reorderLevel}
                onChange={(e) => setDraft((prev) => ({ ...prev, reorderLevel: e.target.value }))}
                error={show('reorderLevel')}
                type="number"
                min={0}
              />
              <p className="mt-1 text-xs text-muted-foreground">
                Triggers Low Stock warning when stock falls below this quantity.
              </p>
            </div>

            <Select
              label="Stock Status"
              value={draft.status}
              onChange={(val) => setDraft((prev) => ({ ...prev, status: val as ItemStatus }))}
              options={statusOptions}
            />

            {/* Calculated Stock Valuation Banner */}
            <div className="sm:col-span-2 rounded-lg border border-border bg-muted/40 p-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">
                    Total Inventory Holding Value
                  </span>
                  <div className="text-xl font-bold text-foreground">
                    {formatInr(totalStockValue)}
                  </div>
                </div>
                <div className="text-xs text-muted-foreground">
                  {numericStock > 0 ? (
                    <span>
                      {numericStock} {draft.uom} @ {formatInr(numericRate)} each
                    </span>
                  ) : (
                    'Zero units currently holding'
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: Tax, Supplier & Storage Yard */}
        <section className="rounded-xl border border-border bg-card p-6 shadow-xs">
          <h2 className="text-base font-semibold text-foreground">Procurement & Storage Location</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            HSN code for GST invoices, preferred vendor stockist, and storage shed or yard.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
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
              placeholder="e.g. Central Warehouse Shed #2, Kukatpally"
              value={draft.storageLocation}
              onChange={(e) => setDraft((prev) => ({ ...prev, storageLocation: e.target.value }))}
            />
          </div>
        </section>

        {/* Section 4: Specifications & Handling */}
        <section className="rounded-xl border border-border bg-card p-6 shadow-xs">
          <h2 className="text-base font-semibold text-foreground">Technical Specifications & Handling</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            IS code standards, strength grades, batch test rules, and weather protection storage instructions.
          </p>

          <div className="mt-5 space-y-4">
            <TextArea
              label="Technical Specifications & Grade Compliance"
              placeholder="e.g. IS 12269:2013 compliant, 28-day compressive strength > 53 MPa, test certificate required..."
              value={draft.specifications}
              onChange={(e) => setDraft((prev) => ({ ...prev, specifications: e.target.value }))}
              rows={2}
            />

            <TextArea
              label="Handling, Stacking & Safety Notes"
              placeholder="e.g. Keep elevated on wooden pallets, plastic wrap against rain, do not stack more than 10 bags high..."
              value={draft.notes}
              onChange={(e) => setDraft((prev) => ({ ...prev, notes: e.target.value }))}
              rows={2}
            />
          </div>
        </section>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
          <Button type="button" variant="secondary" onClick={() => navigate('/items')}>
            Cancel
          </Button>
          <Button type="button" onClick={save}>
            {isEdit ? 'Update Item' : 'Add to Catalog'}
          </Button>
        </div>
      </div>
    </PageFrame>
  )
}
