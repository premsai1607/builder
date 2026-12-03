import { ArrowLeft, ArrowRight, Check } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ErrorState, PageFrame } from '@/components/ui/empty-state'
import { Input, StepProgress, TextArea } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { useAuth } from '@/context/AuthContext'
import { useData } from '@/context/DataContext'
import { peekSupplierCode } from '@/lib/db'
import { formatInr } from '@/lib/format'
import { isEmailValid, isPanValid, isPhoneValid } from '@/lib/validation'
import { tenantApi } from '@/services/tenantApi'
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
  const { isTenantUser, tenantSlug, tenantToken } = useAuth()
  const { suppliers, projects, addSupplier, updateSupplier } = useData()

  const existing = isTenantUser ? undefined : (id ? suppliers.find((s) => s.id === id) : undefined)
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
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [loadingRecord, setLoadingRecord] = useState(Boolean(isEdit && isTenantUser))
  const [loadError, setLoadError] = useState(false)

  useEffect(() => {
    if (!isEdit || !isTenantUser || !id || !tenantSlug || !tenantToken) return
    let cancelled = false
    setLoadingRecord(true)
    setLoadError(false)
    tenantApi
      .getSupplier(tenantSlug, tenantToken, id)
      .then((item) => {
        if (cancelled) return
        setDraft({
          ...emptyDraft,
          vendorName: item.supplierFirmName || '',
          contactPerson: item.name || '',
          phone: item.mobileNumber || '',
          email: item.email || '',
          gstin: item.gstNumber || '',
          address: item.address || '',
          city: item.city || 'Hyderabad',
          status: (item.status as SupplierStatus) || 'Active',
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
          Loading supplier...
        </div>
      </PageFrame>
    )
  }

  if (isEdit && (isTenantUser ? loadError : !existing)) {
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

  async function save() {
    setTouched(true)
    if (Object.values(errors).some(Boolean)) {
      toast.error('Please resolve the highlighted form errors.')
      return
    }

    if (isTenantUser) {
      try {
        const apiPayload = {
          supplierFirmName: draft.vendorName.trim(),
          name: draft.contactPerson.trim(),
          email: draft.email.trim(),
          mobileNumber: draft.phone.replace(/\D/g, '').slice(0, 10),
          address: draft.address.trim() || '-',
          city: draft.city.trim() || 'Hyderabad',
          gstNumber: draft.gstin.trim().toUpperCase(),
          status: draft.status,
        }
        if (id) {
          await tenantApi.updateSupplier(tenantSlug ?? undefined, tenantToken ?? undefined, id, apiPayload)
          toast.success(`Supplier ${draft.vendorName} updated successfully.`)
        } else {
          await tenantApi.createSupplier(tenantSlug ?? undefined, tenantToken ?? undefined, apiPayload)
          toast.success(`Supplier ${draft.vendorName} registered successfully.`)
        }
        navigate('/suppliers')
      } catch (err: any) {
        toast.error(err.message || 'Failed to save supplier')
      }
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

  function nextStep() {
    setTouched(true)
    if (step === 1 && (errors.vendorName || errors.contactPerson || errors.phone || errors.email)) return
    if (step === 2 && (errors.totalBilled || errors.amountPaid)) return
    setTouched(false)
    setStep((s) => (s === 1 ? 2 : 3))
  }

  const codePreview = existing ? existing.supplierCode : peekSupplierCode()

  return (
    <PageFrame>
      <div className="mx-auto max-w-xl space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => (step > 1 ? setStep((s) => (s === 3 ? 2 : 1)) : navigate('/suppliers'))}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-foreground transition hover:bg-muted active:scale-95 cursor-pointer"
              aria-label="Back"
            >
              <ArrowLeft size={16} />
            </button>
            <h1 className="text-base sm:text-lg font-semibold tracking-tight text-foreground">
              {isEdit ? `Edit Supplier (${codePreview})` : 'Register Supplier'}
            </h1>
          </div>
          <span className="rounded-md bg-primary-soft px-2.5 py-1 font-mono text-xs font-medium text-primary">
            {codePreview}
          </span>
        </div>

        <StepProgress
          currentStep={step}
          totalSteps={3}
          stepTitle={step === 1 ? 'Vendor & contact' : step === 2 ? 'Credit & billing' : 'Tax, bank & delivery'}
        />

        {step === 1 && (
          <div className="rounded-xl border border-border bg-card p-5 shadow-xs space-y-4">
            <Input
              label="Supplier / Vendor Name"
              placeholder="e.g. UltraTech Building Solutions Depot"
              value={draft.vendorName}
              onChange={(e) => setDraft((prev) => ({ ...prev, vendorName: e.target.value }))}
              error={show('vendorName')}
              required
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Contact Person"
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
                placeholder="e.g. billing@supplier.com"
                value={draft.email}
                onChange={(e) => setDraft((prev) => ({ ...prev, email: e.target.value }))}
                error={show('email')}
                type="email"
              />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="rounded-xl border border-border bg-card p-5 shadow-xs space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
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
                label="Credit Limit (₹)"
                placeholder="e.g. 5000000"
                value={draft.creditLimit}
                onChange={(e) => setDraft((prev) => ({ ...prev, creditLimit: e.target.value }))}
                type="number"
                min={0}
              />

              <Input
                label="Total Invoiced (₹)"
                placeholder="e.g. 3850000"
                value={draft.totalBilled}
                onChange={(e) => setDraft((prev) => ({ ...prev, totalBilled: e.target.value }))}
                error={show('totalBilled')}
                type="number"
                min={0}
              />

              <Input
                label="Payments Released (₹)"
                placeholder="e.g. 3100000"
                value={draft.amountPaid}
                onChange={(e) => setDraft((prev) => ({ ...prev, amountPaid: e.target.value }))}
                error={show('amountPaid')}
                type="number"
                min={0}
              />
            </div>

            <div className="rounded-lg border border-border bg-muted/40 p-3 flex items-center justify-between text-xs">
              <span className="text-muted-foreground font-medium">Outstanding Payable</span>
              <span className="font-bold text-foreground">{formatInr(outstandingPayable)}</span>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="rounded-xl border border-border bg-card p-5 shadow-xs space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="GSTIN Number"
                placeholder="e.g. 36AAACU1234F1Z1"
                value={draft.gstin}
                onChange={(e) => setDraft((prev) => ({ ...prev, gstin: e.target.value.toUpperCase() }))}
                maxLength={15}
              />

              <Input
                label="PAN Number"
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
                label="IFSC Code"
                placeholder="e.g. HDFC0001234"
                value={draft.ifsc}
                onChange={(e) => setDraft((prev) => ({ ...prev, ifsc: e.target.value.toUpperCase() }))}
                maxLength={11}
              />

              <Select
                label="Vendor Status"
                value={draft.status}
                onChange={(val) => setDraft((prev) => ({ ...prev, status: val as SupplierStatus }))}
                options={statusOptions}
              />

              <Input
                label="City / Supply Hub"
                placeholder="e.g. Hyderabad"
                value={draft.city}
                onChange={(e) => setDraft((prev) => ({ ...prev, city: e.target.value }))}
              />

              <Select
                label="Rating"
                value={draft.rating}
                onChange={(val) => setDraft((prev) => ({ ...prev, rating: val }))}
                options={[
                  { value: '5', label: '5 Stars - Top Tier' },
                  { value: '4', label: '4 Stars - Reliable' },
                  { value: '3', label: '3 Stars - Standard' },
                  { value: '2', label: '2 Stars - Delays' },
                  { value: '1', label: '1 Star - Caution' },
                ]}
              />
            </div>

            <TextArea
              label="Yard / Warehouse Address"
              placeholder="Warehouse yard, plot number..."
              value={draft.address}
              onChange={(e) => setDraft((prev) => ({ ...prev, address: e.target.value }))}
              rows={2}
            />

            <TextArea
              label="Delivery Logistics & Notes"
              placeholder="e.g. Unloading included at site..."
              value={draft.notes}
              onChange={(e) => setDraft((prev) => ({ ...prev, notes: e.target.value }))}
              rows={2}
            />
          </div>
        )}

        <div className="sticky bottom-0 z-20 -mx-4 -mb-4 mt-6 flex items-center gap-3 border-t border-border bg-card/95 px-4 py-3 backdrop-blur-md">
          {step === 1 ? (
            <button
              type="button"
              onClick={() => navigate('/suppliers')}
              className="flex-1 h-11 rounded-xl border border-border bg-card font-medium text-xs sm:text-sm text-foreground transition hover:bg-muted active:scale-95 cursor-pointer"
            >
              Cancel
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setStep((s) => (s === 3 ? 2 : 1))}
              className="flex-1 h-11 rounded-xl border border-border bg-card font-medium text-xs sm:text-sm text-foreground transition hover:bg-muted active:scale-95 cursor-pointer"
            >
              Back
            </button>
          )}

          {step < 3 ? (
            <button
              type="button"
              onClick={nextStep}
              className="flex-2 h-11 flex items-center justify-center gap-2 rounded-xl bg-primary px-5 font-medium text-xs sm:text-sm text-primary-foreground shadow-xs transition hover:opacity-90 active:scale-95 cursor-pointer"
            >
              <span>Continue</span>
              <ArrowRight size={16} />
            </button>
          ) : (
            <button
              type="button"
              onClick={save}
              className="flex-2 h-11 flex items-center justify-center gap-2 rounded-xl bg-primary px-5 font-medium text-xs sm:text-sm text-primary-foreground shadow-xs transition hover:opacity-90 active:scale-95 cursor-pointer"
            >
              <span>{isEdit ? 'Update Supplier' : 'Register Supplier'}</span>
              <Check size={16} />
            </button>
          )}
        </div>
      </div>
    </PageFrame>
  )
}
