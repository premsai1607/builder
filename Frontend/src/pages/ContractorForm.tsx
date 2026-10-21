import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { ErrorState, PageFrame } from '@/components/ui/empty-state'
import { DateField, Input, TextArea } from '@/components/ui/input'
import { PageHeader } from '@/components/ui/page-header'
import { Select } from '@/components/ui/select'
import { useData } from '@/context/DataContext'
import { peekContractorCode } from '@/lib/db'
import { formatInr } from '@/lib/format'
import { isEmailValid, isPanValid, isPhoneValid } from '@/lib/validation'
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
  const { contractors, projects, addContractor, updateContractor } = useData()

  const existing = id ? contractors.find((c) => c.id === id) : undefined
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

  if (isEdit && !existing) {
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

  function save() {
    setTouched(true)
    if (Object.values(errors).some(Boolean)) {
      toast.error('Please resolve the highlighted form errors.')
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

  const codePreview = existing ? existing.contractorCode : peekContractorCode()

  return (
    <PageFrame>
      <PageHeader
        title={isEdit ? `Edit Contractor • ${draft.companyName || 'Agency'}` : 'Register New Contractor'}
        description={`System Code: ${codePreview} • Manage sub-contractor agreement and commercial scope`}
      >
        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={() => navigate('/contractors')}>
            Cancel
          </Button>
          <Button onClick={save}>
            {isEdit ? 'Update Contractor' : 'Register Contractor'}
          </Button>
        </div>
      </PageHeader>

      <div className="mx-auto mt-6 max-w-4xl space-y-6">
        {/* Section 1: Agency & Contact Person */}
        <section className="rounded-xl border border-border bg-card p-6 shadow-xs">
          <h2 className="text-base font-semibold text-foreground">Agency & Contact Information</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Basic details of the sub-contractor firm, proprietor, and key contact person.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Input
                label="Company / Agency Name"
                placeholder="e.g. Apex RCC Infrastructure Pvt Ltd"
                value={draft.companyName}
                onChange={(e) => setDraft((prev) => ({ ...prev, companyName: e.target.value }))}
                error={show('companyName')}
                required
              />
            </div>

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
              placeholder="e.g. contact@agency.com (Optional)"
              value={draft.email}
              onChange={(e) => setDraft((prev) => ({ ...prev, email: e.target.value }))}
              error={show('email')}
              type="email"
            />
          </div>
        </section>

        {/* Section 2: Deployment & Commercials */}
        <section className="rounded-xl border border-border bg-card p-6 shadow-xs">
          <h2 className="text-base font-semibold text-foreground">Work Order & Commercial Terms</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Assigned project site, agreed contract value, running bills paid, and payment schedule.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Select
              label="Assigned Construction Project"
              value={draft.projectId}
              onChange={(val) => setDraft((prev) => ({ ...prev, projectId: val }))}
              options={projectOptions}
            />

            <Input
              label="Deployed Labor Strength (Workers)"
              placeholder="e.g. 25"
              value={draft.laborStrength}
              onChange={(e) => setDraft((prev) => ({ ...prev, laborStrength: e.target.value }))}
              type="number"
              min={1}
            />

            <div>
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
              {numericContractValue > 0 && (
                <p className="mt-1 text-xs font-medium text-primary">
                  {formatInr(numericContractValue)}
                </p>
              )}
            </div>

            <div>
              <Input
                label="Amount Paid to Date (₹)"
                placeholder="e.g. 3200000"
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

            {/* Calculated Balance Preview Banner */}
            <div className="sm:col-span-2 rounded-lg border border-border bg-muted/40 p-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">
                    Outstanding Balance Due
                  </span>
                  <div className="text-xl font-bold text-foreground">
                    {formatInr(balanceDue)}
                  </div>
                </div>
                <div className="text-xs text-muted-foreground">
                  {numericContractValue > 0 ? (
                    <span>
                      {Math.round((numericAmountPaid / numericContractValue) * 100)}% Settled •{' '}
                      {Math.round((balanceDue / numericContractValue) * 100)}% Pending
                    </span>
                  ) : (
                    'Enter contract value to calculate billing ratio'
                  )}
                </div>
              </div>
            </div>

            <div className="sm:col-span-2">
              <Input
                label="Payment Terms / Milestone Schedule"
                placeholder="e.g. Running Account (RA) Bills - Bi-weekly with 5% retention"
                value={draft.paymentTerms}
                onChange={(e) => setDraft((prev) => ({ ...prev, paymentTerms: e.target.value }))}
              />
            </div>
          </div>
        </section>

        {/* Section 3: Compliance & Office Location */}
        <section className="rounded-xl border border-border bg-card p-6 shadow-xs">
          <h2 className="text-base font-semibold text-foreground">Compliance & Legal Information</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Tax IDs (GSTIN & PAN) for invoicing, and registered office / workshop address.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Input
              label="GSTIN Number (15 Characters)"
              placeholder="e.g. 36AABCA1234F1Z5"
              value={draft.gstin}
              onChange={(e) => setDraft((prev) => ({ ...prev, gstin: e.target.value.toUpperCase() }))}
              maxLength={15}
            />

            <Input
              label="PAN Number (10 Characters)"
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

            <div className="sm:col-span-2">
              <TextArea
                label="Office / Workshop Address"
                placeholder="Office suite, industrial estate, or yard address"
                value={draft.address}
                onChange={(e) => setDraft((prev) => ({ ...prev, address: e.target.value }))}
                rows={2}
              />
            </div>
          </div>
        </section>

        {/* Section 4: Timeline & Notes */}
        <section className="rounded-xl border border-border bg-card p-6 shadow-xs">
          <h2 className="text-base font-semibold text-foreground">Contract Timeline & Scope Notes</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Contract commencement date, targeted handover, and special terms.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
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

            <div className="sm:col-span-2">
              <TextArea
                label="Scope of Work / Special Contract Notes"
                placeholder="Mention specific packages, e.g. Tower A & B RCC casting up to 14th slab, material supply clause, machinery included..."
                value={draft.notes}
                onChange={(e) => setDraft((prev) => ({ ...prev, notes: e.target.value }))}
                rows={3}
              />
            </div>
          </div>
        </section>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
          <Button type="button" variant="secondary" onClick={() => navigate('/contractors')}>
            Cancel
          </Button>
          <Button type="button" onClick={save}>
            {isEdit ? 'Update Contractor' : 'Register Contractor'}
          </Button>
        </div>
      </div>
    </PageFrame>
  )
}
