import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { ErrorState, PageFrame } from '@/components/ui/empty-state'
import { Input, TextArea } from '@/components/ui/input'
import { PageHeader } from '@/components/ui/page-header'
import { Select } from '@/components/ui/select'
import { useData } from '@/context/DataContext'
import { peekSupplierCode } from '@/lib/db'
import { formatInr } from '@/lib/format'
import { isEmailValid, isPanValid, isPhoneValid } from '@/lib/validation'
import type { SupplierCategory, SupplierStatus } from '@/types'

type Draft = {
  vendorName: string
  contactPerson: string
  phone: string
  email: string
  category: SupplierCategory
  projectId: string
  creditPeriodDays: string
  creditLimit: string
  totalBilled: string
  amountPaid: string
  gstin: string
  pan: string
  bankName: string
  accountNumber: string
  ifsc: string
  address: string
  city: string
  status: SupplierStatus
  rating: string
  notes: string
}

const emptyDraft: Draft = {
  vendorName: '',
  contactPerson: '',
  phone: '',
  email: '',
  category: 'Cement & RMC',
  projectId: '',
  creditPeriodDays: '30',
  creditLimit: '2000000',
  totalBilled: '',
  amountPaid: '0',
  gstin: '',
  pan: '',
  bankName: 'HDFC Bank',
  accountNumber: '',
  ifsc: '',
  address: '',
  city: 'Hyderabad',
  status: 'Active',
  rating: '5',
  notes: '',
}

const categoryOptions: { value: SupplierCategory; label: string }[] = [
  { value: 'Cement & RMC', label: 'Cement & RMC (Ready Mix Concrete)' },
  { value: 'TMT Steel & Rebars', label: 'TMT Steel & Structural Rebars' },
  { value: 'Sand & Aggregates', label: 'Sand, Aggregates & Gravel' },
  { value: 'Bricks & AAC Blocks', label: 'Bricks, AAC Blocks & Fly Ash' },
  { value: 'Plumbing & Sanitary', label: 'Plumbing & Sanitary Ware' },
  { value: 'Electrical & Lighting', label: 'Electrical, Cables & Lighting' },
  { value: 'Paints & Chemicals', label: 'Paints & Waterproofing Chemicals' },
  { value: 'Tiles & Marble', label: 'Tiles, Granite & Natural Marble' },
  { value: 'Wood & Hardware', label: 'Plywood, Timber & Hardware' },
  { value: 'Glass & Aluminium', label: 'Glass, Aluminium & UPVC' },
]

const statusOptions: { value: SupplierStatus; label: string }[] = [
  { value: 'Active', label: 'Active Vendor' },
  { value: 'Preferred', label: 'Preferred Vendor (Key Partner)' },
  { value: 'Under Review', label: 'Under Review / Trial' },
  { value: 'Blocked', label: 'Blocked / Blacklisted' },
]

export function SupplierForm() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const { suppliers, projects, addSupplier, updateSupplier } = useData()

  const existing = id ? suppliers.find((s) => s.id === id) : undefined
  const [draft, setDraft] = useState<Draft>(() => {
    if (existing) {
      return {
        vendorName: existing.vendorName,
        contactPerson: existing.contactPerson,
        phone: existing.phone,
        email: existing.email || '',
        category: existing.category,
        projectId: existing.projectId || '',
        creditPeriodDays: String(existing.creditPeriodDays || '30'),
        creditLimit: String(existing.creditLimit || '0'),
        totalBilled: String(existing.totalBilled || ''),
        amountPaid: String(existing.amountPaid || '0'),
        gstin: existing.gstin || '',
        pan: existing.pan || '',
        bankName: existing.bankName || '',
        accountNumber: existing.accountNumber || '',
        ifsc: existing.ifsc || '',
        address: existing.address || '',
        city: existing.city || 'Hyderabad',
        status: existing.status,
        rating: String(existing.rating || '5'),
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
          title="Supplier not found"
          description="The supplier agency you are trying to edit does not exist or may have been removed."
          onRetry={() => navigate('/suppliers')}
        />
      </PageFrame>
    )
  }

  const numericTotalBilled = Number(draft.totalBilled) || 0
  const numericAmountPaid = Number(draft.amountPaid) || 0
  const outstandingPayable = Math.max(0, numericTotalBilled - numericAmountPaid)

  const errors = {
    vendorName: !draft.vendorName.trim() ? 'Supplier or vendor name is required.' : null,
    contactPerson: !draft.contactPerson.trim() ? 'Contact person name is required.' : null,
    phone: !draft.phone.trim()
      ? 'Mobile number is required.'
      : !isPhoneValid(draft.phone)
        ? 'Enter a valid 10-digit mobile number.'
        : null,
    email: draft.email.trim() && !isEmailValid(draft.email.trim()) ? 'Enter a valid email address.' : null,
    totalBilled: numericTotalBilled < 0 ? 'Total billed amount cannot be negative.' : null,
    amountPaid:
      numericAmountPaid < 0
        ? 'Amount paid cannot be negative.'
        : numericAmountPaid > numericTotalBilled && numericTotalBilled > 0
          ? 'Amount paid cannot exceed total billed amount.'
          : null,
    pan: draft.pan.trim() && !isPanValid(draft.pan.trim()) ? 'Enter a valid 10-character PAN (e.g. ABCDE1234F).' : null,
  }

  const show = (field: keyof typeof errors) => (touched ? errors[field] : null)

  function save() {
    setTouched(true)
    if (Object.values(errors).some(Boolean)) {
      toast.error('Please resolve the highlighted form errors.')
      return
    }

    const assignedProject = projects.find((p) => p.id === draft.projectId)
    const payload = {
      vendorName: draft.vendorName.trim(),
      contactPerson: draft.contactPerson.trim(),
      phone: draft.phone.replace(/\D/g, '').slice(0, 10),
      email: draft.email.trim(),
      category: draft.category,
      projectId: draft.projectId,
      projectName: assignedProject ? assignedProject.name : 'Multiple Sites / General',
      creditPeriodDays: Number(draft.creditPeriodDays) || 30,
      creditLimit: Number(draft.creditLimit) || 0,
      totalBilled: numericTotalBilled,
      amountPaid: numericAmountPaid,
      gstin: draft.gstin.trim().toUpperCase(),
      pan: draft.pan.trim().toUpperCase(),
      bankName: draft.bankName.trim(),
      accountNumber: draft.accountNumber.trim(),
      ifsc: draft.ifsc.trim().toUpperCase(),
      address: draft.address.trim(),
      city: draft.city.trim(),
      status: draft.status,
      rating: Number(draft.rating) || 5,
      notes: draft.notes.trim(),
    }

    if (existing) {
      updateSupplier(existing.id, payload)
      toast.success(`Supplier ${draft.vendorName} updated successfully.`)
    } else {
      addSupplier(payload)
      toast.success(`Supplier ${draft.vendorName} registered successfully.`)
    }

    navigate('/suppliers')
  }

  const projectOptions = [
    { value: '', label: 'Multiple Sites / General Pool' },
    ...projects.map((p) => ({ value: p.id, label: `${p.name} (${p.status})` })),
  ]

  const codePreview = existing ? existing.supplierCode : peekSupplierCode()

  return (
    <PageFrame>
      <PageHeader
        title={isEdit ? `Edit Supplier • ${draft.vendorName || 'Vendor'}` : 'Register New Material Supplier'}
        description={`System Code: ${codePreview} • Manage builder materials vendor, procurement terms, and payables`}
      >
        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={() => navigate('/suppliers')}>
            Cancel
          </Button>
          <Button onClick={save}>
            {isEdit ? 'Update Supplier' : 'Register Supplier'}
          </Button>
        </div>
      </PageHeader>

      <div className="mx-auto mt-6 max-w-4xl space-y-6">
        {/* Section 1: Vendor Profile & Contact */}
        <section className="rounded-xl border border-border bg-card p-6 shadow-xs">
          <h2 className="text-base font-semibold text-foreground">Vendor & Contact Information</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Identity of the material supplier, authorized representative, and communication channels.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Input
                label="Supplier / Vendor Name"
                placeholder="e.g. UltraTech Building Solutions Depot"
                value={draft.vendorName}
                onChange={(e) => setDraft((prev) => ({ ...prev, vendorName: e.target.value }))}
                error={show('vendorName')}
                required
              />
            </div>

            <Input
              label="Contact Person / Representative"
              placeholder="e.g. Kishore Agarwal"
              value={draft.contactPerson}
              onChange={(e) => setDraft((prev) => ({ ...prev, contactPerson: e.target.value }))}
              error={show('contactPerson')}
              required
            />

            <Select
              label="Material Category"
              value={draft.category}
              onChange={(val) => setDraft((prev) => ({ ...prev, category: val as SupplierCategory }))}
              options={categoryOptions}
            />

            <Input
              label="Mobile Number"
              placeholder="e.g. 9848011223"
              value={draft.phone}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, phone: e.target.value.replace(/\D/g, '').slice(0, 10) }))
              }
              error={show('phone')}
              type="tel"
              maxLength={10}
              required
            />

            <Input
              label="Email Address"
              placeholder="e.g. billing@supplier.com (Optional)"
              value={draft.email}
              onChange={(e) => setDraft((prev) => ({ ...prev, email: e.target.value }))}
              error={show('email')}
              type="email"
            />
          </div>
        </section>

        {/* Section 2: Procurement & Credit Terms */}
        <section className="rounded-xl border border-border bg-card p-6 shadow-xs">
          <h2 className="text-base font-semibold text-foreground">Commercial & Credit Terms</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Credit duration, credit limit exposure, billing to date, and outstanding payables.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Select
              label="Primary Site Deployment"
              value={draft.projectId}
              onChange={(val) => setDraft((prev) => ({ ...prev, projectId: val }))}
              options={projectOptions}
            />

            <Input
              label="Credit Period (Days)"
              placeholder="e.g. 30"
              value={draft.creditPeriodDays}
              onChange={(e) => setDraft((prev) => ({ ...prev, creditPeriodDays: e.target.value }))}
              type="number"
              min={0}
            />

            <Input
              label="Credit Limit Exposure (₹)"
              placeholder="e.g. 5000000"
              value={draft.creditLimit}
              onChange={(e) => setDraft((prev) => ({ ...prev, creditLimit: e.target.value }))}
              type="number"
              min={0}
            />

            <div>
              <Input
                label="Total Cumulative Invoiced (₹)"
                placeholder="e.g. 3850000"
                value={draft.totalBilled}
                onChange={(e) => setDraft((prev) => ({ ...prev, totalBilled: e.target.value }))}
                error={show('totalBilled')}
                type="number"
                min={0}
              />
              {numericTotalBilled > 0 && (
                <p className="mt-1 text-xs font-medium text-primary">
                  {formatInr(numericTotalBilled)}
                </p>
              )}
            </div>

            <div>
              <Input
                label="Total Payments Released (₹)"
                placeholder="e.g. 3100000"
                value={draft.amountPaid}
                onChange={(e) => setDraft((prev) => ({ ...prev, amountPaid: e.target.value }))}
                error={show('amountPaid')}
                type="number"
                min={0}
              />
              {numericAmountPaid > 0 && (
                <p className="mt-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                  Paid: {formatInr(numericAmountPaid)}
                </p>
              )}
            </div>

            {/* Calculated Payable Banner */}
            <div className="sm:col-span-2 rounded-lg border border-border bg-muted/40 p-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">
                    Outstanding Payable to Supplier
                  </span>
                  <div className="text-xl font-bold text-foreground">
                    {formatInr(outstandingPayable)}
                  </div>
                </div>
                <div className="text-xs text-muted-foreground">
                  {numericTotalBilled > 0 ? (
                    <span>
                      {Math.round((numericAmountPaid / numericTotalBilled) * 100)}% Cleared •{' '}
                      {Math.round((outstandingPayable / numericTotalBilled) * 100)}% Due
                    </span>
                  ) : (
                    'Enter billing figures to monitor credit exposure'
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: Tax Compliance & Bank Account */}
        <section className="rounded-xl border border-border bg-card p-6 shadow-xs">
          <h2 className="text-base font-semibold text-foreground">Tax Compliance & Settlement Bank</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            GSTIN for Input Tax Credit (ITC) reconciliation and RTGS/NEFT settlement bank details.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Input
              label="GSTIN Number (15 Characters)"
              placeholder="e.g. 36AAACU1234F1Z1"
              value={draft.gstin}
              onChange={(e) => setDraft((prev) => ({ ...prev, gstin: e.target.value.toUpperCase() }))}
              maxLength={15}
            />

            <Input
              label="PAN Number (10 Characters)"
              placeholder="e.g. AAACU1234F"
              value={draft.pan}
              onChange={(e) => setDraft((prev) => ({ ...prev, pan: e.target.value.toUpperCase() }))}
              error={show('pan')}
              maxLength={10}
            />

            <Input
              label="Settlement Bank Name"
              placeholder="e.g. HDFC Bank"
              value={draft.bankName}
              onChange={(e) => setDraft((prev) => ({ ...prev, bankName: e.target.value }))}
            />

            <Input
              label="Account Number"
              placeholder="e.g. 50200012345678"
              value={draft.accountNumber}
              onChange={(e) => setDraft((prev) => ({ ...prev, accountNumber: e.target.value }))}
            />

            <Input
              label="IFSC Code (11 Characters)"
              placeholder="e.g. HDFC0001234"
              value={draft.ifsc}
              onChange={(e) => setDraft((prev) => ({ ...prev, ifsc: e.target.value.toUpperCase() }))}
              maxLength={11}
            />

            <Select
              label="Vendor Relationship Status"
              value={draft.status}
              onChange={(val) => setDraft((prev) => ({ ...prev, status: val as SupplierStatus }))}
              options={statusOptions}
            />
          </div>
        </section>

        {/* Section 4: Location & Delivery Logistics */}
        <section className="rounded-xl border border-border bg-card p-6 shadow-xs">
          <h2 className="text-base font-semibold text-foreground">Yard Location & Delivery Terms</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Dispatch yard/warehouse location, delivery lead time, and supply terms.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Input
              label="City / Supply Hub"
              placeholder="e.g. Hyderabad"
              value={draft.city}
              onChange={(e) => setDraft((prev) => ({ ...prev, city: e.target.value }))}
            />

            <Select
              label="Quality & Delivery Rating"
              value={draft.rating}
              onChange={(val) => setDraft((prev) => ({ ...prev, rating: val }))}
              options={[
                { value: '5', label: '5 Stars - Top Tier Preferred Supplier' },
                { value: '4', label: '4 Stars - Reliable On-time Supplier' },
                { value: '3', label: '3 Stars - Standard Market Vendor' },
                { value: '2', label: '2 Stars - Occasional Delivery Delays' },
                { value: '1', label: '1 Star - Quality Issues / Caution' },
              ]}
            />

            <div className="sm:col-span-2">
              <TextArea
                label="Yard / Dispatch Warehouse Address"
                placeholder="Warehouse yard, plot number, industrial area..."
                value={draft.address}
                onChange={(e) => setDraft((prev) => ({ ...prev, address: e.target.value }))}
                rows={2}
              />
            </div>

            <div className="sm:col-span-2">
              <TextArea
                label="Delivery Logistics & Supply Notes"
                placeholder="e.g. Unloading included at site, minimum order 200 bags, test certificates compulsory with every batch..."
                value={draft.notes}
                onChange={(e) => setDraft((prev) => ({ ...prev, notes: e.target.value }))}
                rows={3}
              />
            </div>
          </div>
        </section>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
          <Button type="button" variant="secondary" onClick={() => navigate('/suppliers')}>
            Cancel
          </Button>
          <Button type="button" onClick={save}>
            {isEdit ? 'Update Supplier' : 'Register Supplier'}
          </Button>
        </div>
      </div>
    </PageFrame>
  )
}
