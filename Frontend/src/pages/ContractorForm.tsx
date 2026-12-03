import { ArrowLeft, ArrowRight, Check } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ErrorState, PageFrame } from '@/components/ui/empty-state'
import { DateField, Input, StepProgress, TextArea } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { useAuth } from '@/context/AuthContext'
import { useData } from '@/context/DataContext'
import { peekContractorCode } from '@/lib/db'
import { formatInr } from '@/lib/format'
import { isEmailValid, isPanValid, isPhoneValid } from '@/lib/validation'
import { tenantApi } from '@/services/tenantApi'
import type { ContractorCategory, ContractorStatus } from '@/types'

type Draft = {
  companyName: string
  contactPerson: string
  phone: string
  email: string
  category: ContractorCategory
  projectId: string
  contractValue: string
  amountPaid: string
  gstin: string
  pan: string
  laborStrength: string
  paymentTerms: string
  address: string
  city: string
  status: ContractorStatus
  startDate: string
  completionDate: string
  notes: string
}

const emptyDraft: Draft = {
  companyName: '',
  contactPerson: '',
  phone: '',
  email: '',
  category: 'Civil / RCC Structure',
  projectId: '',
  contractValue: '',
  amountPaid: '0',
  gstin: '',
  pan: '',
  laborStrength: '15',
  paymentTerms: 'Running Account (RA) Bills - Bi-weekly',
  address: '',
  city: 'Hyderabad',
  status: 'Active',
  startDate: new Date().toISOString().slice(0, 10),
  completionDate: '',
  notes: '',
}

const categoryOptions: { value: ContractorCategory; label: string }[] = [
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
]

const statusOptions: { value: ContractorStatus; label: string }[] = [
  { value: 'Active', label: 'Active (On Site)' },
  { value: 'Under Review', label: 'Under Review / Bidding' },
  { value: 'Completed', label: 'Contract Completed' },
  { value: 'Inactive', label: 'Inactive / Terminated' },
]

export function ContractorForm() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const { isTenantUser, tenantSlug, tenantToken } = useAuth()
  const { contractors, projects, addContractor, updateContractor } = useData()

  const existing = isTenantUser ? undefined : (id ? contractors.find((c) => c.id === id) : undefined)
  const [draft, setDraft] = useState<Draft>(() => {
    if (existing) {
      return {
        companyName: existing.companyName,
        contactPerson: existing.contactPerson,
        phone: existing.phone,
        email: existing.email || '',
        category: existing.category,
        projectId: existing.projectId || '',
        contractValue: String(existing.contractValue || ''),
        amountPaid: String(existing.amountPaid || '0'),
        gstin: existing.gstin || '',
        pan: existing.pan || '',
        laborStrength: String(existing.laborStrength || '10'),
        paymentTerms: existing.paymentTerms || '',
        address: existing.address || '',
        city: existing.city || 'Hyderabad',
        status: existing.status,
        startDate: existing.startDate || '',
        completionDate: existing.completionDate || '',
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
      .getContractor(tenantSlug, tenantToken, id)
      .then((item) => {
        if (cancelled) return
        setDraft({
          ...emptyDraft,
          companyName: item.name || '',
          contactPerson: item.name || '',
          phone: item.phone || '',
          email: item.email || '',
          pan: item.panNumber || '',
          address: item.address || '',
          notes: item.description || '',
          status: (item.status as ContractorStatus) || 'Active',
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
          Loading contractor...
        </div>
      </PageFrame>
    )
  }

  if (isEdit && (isTenantUser ? loadError : !existing)) {
    return (
      <PageFrame>
        <ErrorState
          title="Contractor not found"
          description="The contractor agency you are trying to edit does not exist or may have been removed."
          onRetry={() => navigate('/contractors')}
        />
      </PageFrame>
    )
  }

  const numericContractValue = Number(draft.contractValue) || 0
  const numericAmountPaid = Number(draft.amountPaid) || 0
  const balanceDue = Math.max(0, numericContractValue - numericAmountPaid)

  const errors = {
    companyName: !draft.companyName.trim() ? 'Company or contractor agency name is required.' : null,
    contactPerson: !draft.contactPerson.trim() ? 'Contact person name is required.' : null,
    phone: !draft.phone.trim()
      ? 'Mobile number is required.'
      : !isPhoneValid(draft.phone)
        ? 'Enter a valid 10-digit mobile number.'
        : null,
    email: draft.email.trim() && !isEmailValid(draft.email.trim()) ? 'Enter a valid email address.' : null,
    contractValue:
      !numericContractValue || numericContractValue <= 0 ? 'Please enter a valid contract value.' : null,
    amountPaid:
      numericAmountPaid < 0
        ? 'Amount paid cannot be negative.'
        : numericAmountPaid > numericContractValue && numericContractValue > 0
          ? 'Amount paid cannot exceed total contract value.'
          : null,
    pan: draft.pan.trim() && !isPanValid(draft.pan.trim()) ? 'Enter a valid 10-character PAN (e.g. ABCDE1234F).' : null,
    startDate: !draft.startDate ? 'Contract start date is required.' : null,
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
          name: draft.companyName.trim(),
          phone: draft.phone.replace(/\D/g, '').slice(0, 10),
          email: draft.email.trim(),
          panNumber: draft.pan.trim().toUpperCase(),
          address: draft.address.trim() || '-',
          description: draft.notes.trim() || undefined,
          status: draft.status,
        }
        if (id) {
          await tenantApi.updateContractor(tenantSlug ?? undefined, tenantToken ?? undefined, id, apiPayload)
          toast.success(`Contractor ${draft.companyName} updated successfully.`)
        } else {
          await tenantApi.createContractor(tenantSlug ?? undefined, tenantToken ?? undefined, apiPayload)
          toast.success(`Contractor ${draft.companyName} registered successfully.`)
        }
        navigate('/contractors')
      } catch (err: any) {
        toast.error(err.message || 'Failed to save contractor')
      }
      return
    }

    const assignedProject = projects.find((p) => p.id === draft.projectId)
    const payload = {
      companyName: draft.companyName.trim(),
      contactPerson: draft.contactPerson.trim(),
      phone: draft.phone.replace(/\D/g, '').slice(0, 10),
      email: draft.email.trim(),
      category: draft.category,
      projectId: draft.projectId,
      projectName: assignedProject ? assignedProject.name : 'Unassigned',
      contractValue: numericContractValue,
      amountPaid: numericAmountPaid,
      gstin: draft.gstin.trim().toUpperCase(),
      pan: draft.pan.trim().toUpperCase(),
      laborStrength: Number(draft.laborStrength) || 0,
      paymentTerms: draft.paymentTerms.trim(),
      address: draft.address.trim(),
      city: draft.city.trim(),
      status: draft.status,
      startDate: draft.startDate,
      completionDate: draft.completionDate,
      notes: draft.notes.trim(),
    }

    if (existing) {
      updateContractor(existing.id, payload)
      toast.success(`Contractor ${draft.companyName} updated successfully.`)
    } else {
      addContractor(payload)
      toast.success(`Contractor ${draft.companyName} registered successfully.`)
    }

    navigate('/contractors')
  }

  const projectOptions = [
    { value: '', label: 'None (Unassigned / General)' },
    ...projects.map((p) => ({ value: p.id, label: `${p.name} (${p.status})` })),
  ]

  function nextStep() {
    setTouched(true)
    if (step === 1 && (errors.companyName || errors.contactPerson || errors.phone || errors.email)) return
    if (step === 2 && (errors.contractValue || errors.amountPaid)) return
    setTouched(false)
    setStep((s) => (s === 1 ? 2 : 3))
  }

  const codePreview = existing ? existing.contractorCode : peekContractorCode()

  return (
    <PageFrame>
      <div className="mx-auto max-w-xl space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => (step > 1 ? setStep((s) => (s === 3 ? 2 : 1)) : navigate('/contractors'))}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-foreground transition hover:bg-muted active:scale-95 cursor-pointer"
              aria-label="Back"
            >
              <ArrowLeft size={16} />
            </button>
            <h1 className="text-base sm:text-lg font-semibold tracking-tight text-foreground">
              {isEdit ? `Edit Contractor (${codePreview})` : 'Register Contractor'}
            </h1>
          </div>
          <span className="rounded-md bg-primary-soft px-2.5 py-1 font-mono text-xs font-medium text-primary">
            {codePreview}
          </span>
        </div>

        <StepProgress
          currentStep={step}
          totalSteps={3}
          stepTitle={step === 1 ? 'Agency & contact' : step === 2 ? 'Work order & billing' : 'Compliance & timeline'}
        />

        {step === 1 && (
          <div className="rounded-xl border border-border bg-card p-5 shadow-xs space-y-4">
            <Input
              label="Company / Agency Name"
              placeholder="e.g. Apex RCC Infrastructure Pvt Ltd"
              value={draft.companyName}
              onChange={(e) => setDraft((prev) => ({ ...prev, companyName: e.target.value }))}
              error={show('companyName')}
              required
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Contact Person / Proprietor"
                placeholder="e.g. Suresh Patel"
                value={draft.contactPerson}
                onChange={(e) => setDraft((prev) => ({ ...prev, contactPerson: e.target.value }))}
                error={show('contactPerson')}
                required
              />

              <Select
                label="Category / Specialization"
                value={draft.category}
                onChange={(val) => setDraft((prev) => ({ ...prev, category: val as ContractorCategory }))}
                options={categoryOptions}
              />

              <Input
                label="Mobile Number"
                placeholder="e.g. 9823011223"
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
                placeholder="e.g. contact@agency.com"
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
                label="Assigned Construction Project"
                value={draft.projectId}
                onChange={(val) => setDraft((prev) => ({ ...prev, projectId: val }))}
                options={projectOptions}
              />

              <Input
                label="Deployed Labor Strength"
                placeholder="e.g. 25"
                value={draft.laborStrength}
                onChange={(e) => setDraft((prev) => ({ ...prev, laborStrength: e.target.value }))}
                type="number"
                min={1}
              />

              <Input
                label="Total Contract Value (₹)"
                placeholder="e.g. 4500000"
                value={draft.contractValue}
                onChange={(e) => setDraft((prev) => ({ ...prev, contractValue: e.target.value }))}
                error={show('contractValue')}
                type="number"
                min={0}
                required
              />

              <Input
                label="Amount Paid to Date (₹)"
                placeholder="e.g. 3200000"
                value={draft.amountPaid}
                onChange={(e) => setDraft((prev) => ({ ...prev, amountPaid: e.target.value }))}
                error={show('amountPaid')}
                type="number"
                min={0}
              />
            </div>

            <div className="rounded-lg border border-border bg-muted/40 p-3 flex items-center justify-between text-xs">
              <span className="text-muted-foreground font-medium">Outstanding Balance Due</span>
              <span className="font-bold text-foreground">{formatInr(balanceDue)}</span>
            </div>

            <Input
              label="Payment Terms / Milestone Schedule"
              placeholder="e.g. Running Account (RA) Bills"
              value={draft.paymentTerms}
              onChange={(e) => setDraft((prev) => ({ ...prev, paymentTerms: e.target.value }))}
            />
          </div>
        )}

        {step === 3 && (
          <div className="rounded-xl border border-border bg-card p-5 shadow-xs space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="GSTIN Number"
                placeholder="e.g. 36AABCA1234F1Z5"
                value={draft.gstin}
                onChange={(e) => setDraft((prev) => ({ ...prev, gstin: e.target.value.toUpperCase() }))}
                maxLength={15}
              />

              <Input
                label="PAN Number"
                placeholder="e.g. AABCA1234F"
                value={draft.pan}
                onChange={(e) => setDraft((prev) => ({ ...prev, pan: e.target.value.toUpperCase() }))}
                error={show('pan')}
                maxLength={10}
              />

              <Input
                label="City / Hub"
                placeholder="e.g. Hyderabad"
                value={draft.city}
                onChange={(e) => setDraft((prev) => ({ ...prev, city: e.target.value }))}
              />

              <Select
                label="Contractor Status"
                value={draft.status}
                onChange={(val) => setDraft((prev) => ({ ...prev, status: val as ContractorStatus }))}
                options={statusOptions}
              />

              <DateField
                label="Contract Start Date"
                value={draft.startDate}
                onChange={(val) => setDraft((prev) => ({ ...prev, startDate: val }))}
                error={show('startDate')}
                required
              />

              <DateField
                label="Target Completion Date"
                value={draft.completionDate}
                onChange={(val) => setDraft((prev) => ({ ...prev, completionDate: val }))}
              />
            </div>

            <TextArea
              label="Office / Workshop Address"
              placeholder="Office suite, industrial estate, or yard address"
              value={draft.address}
              onChange={(e) => setDraft((prev) => ({ ...prev, address: e.target.value }))}
              rows={2}
            />

            <TextArea
              label="Scope of Work / Special Contract Notes"
              placeholder="Mention specific packages..."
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
              onClick={() => navigate('/contractors')}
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
              <span>{isEdit ? 'Update Contractor' : 'Register Contractor'}</span>
              <Check size={16} />
            </button>
          )}
        </div>
      </div>
    </PageFrame>
  )
}
