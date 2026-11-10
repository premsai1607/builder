import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Building2, Check, Home } from 'lucide-react'
import { toast } from 'sonner'
import { ErrorState, PageFrame } from '@/components/ui/empty-state'
import { DateField, Input, MoneyField, RadioCard, StepProgress, Textarea } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { useData } from '@/context/DataContext'
import { peekBookingCode } from '@/lib/db'
import { formatInr, parseDigits } from '@/lib/format'
import type { Booking, BookingStatus, PaymentMode } from '@/types'

type Draft = {
  customerId: string
  projectId: string
  unitNumber: string
  bookingDate: string
  areaSqft: string
  ratePerSqft: string
  totalAmount: string
  bookingAmount: string
  paymentMode: PaymentMode
  status: BookingStatus
  handoverDate: string
  notes: string
}

const emptyDraft: Draft = {
  customerId: '',
  projectId: '',
  unitNumber: '',
  bookingDate: new Date().toISOString().slice(0, 10),
  areaSqft: '',
  ratePerSqft: '',
  totalAmount: '',
  bookingAmount: '',
  paymentMode: 'Bank Transfer',
  status: 'Confirmed',
  handoverDate: '',
  notes: '',
}

const statusOptions: { value: BookingStatus; label: string }[] = [
  { value: 'Confirmed', label: 'Confirmed' },
  { value: 'Token Paid', label: 'Token Paid' },
  { value: 'Agreement Done', label: 'Agreement Done' },
  { value: 'Cancelled', label: 'Cancelled' },
]

function toDraft(booking: Booking): Draft {
  return {
    customerId: booking.customerId,
    projectId: booking.projectId,
    unitNumber: booking.unitNumber,
    bookingDate: booking.bookingDate,
    areaSqft: String(booking.areaSqft || ''),
    ratePerSqft: String(booking.ratePerSqft || ''),
    totalAmount: String(booking.totalAmount || ''),
    bookingAmount: String(booking.bookingAmount || ''),
    paymentMode: booking.paymentMode,
    status: booking.status,
    handoverDate: booking.handoverDate || '',
    notes: booking.notes || '',
  }
}

export function BookingForm() {
  const { id } = useParams()
  const isNew = !id
  const navigate = useNavigate()
  const { customers, projects, bookings, addBooking, updateBooking } = useData()

  const existing = bookings.find((b) => b.id === id)
  const [draft, setDraft] = useState<Draft>(() => (existing ? toDraft(existing) : emptyDraft))
  const [step, setStep] = useState<1 | 2>(1)
  const [touched, setTouched] = useState(false)

  // Initialize customer/project if none selected and lists available
  useEffect(() => {
    if (existing) {
      setDraft(toDraft(existing))
    } else {
      setDraft((current) => ({
        ...current,
        customerId: current.customerId || customers[0]?.id || '',
        projectId: current.projectId || projects[0]?.id || '',
      }))
    }
  }, [id, existing, customers, projects])

  // When project changes, auto-suggest rate per sq ft if not set
  function handleProjectChange(projId: string) {
    const selectedProj = projects.find((p) => p.id === projId)
    setDraft((curr) => {
      const nextRate = selectedProj ? String(selectedProj.pricePerSqft) : curr.ratePerSqft
      const area = parseDigits(curr.areaSqft) ?? 0
      const rate = parseDigits(nextRate) ?? 0
      const total = area > 0 && rate > 0 ? String(area * rate) : curr.totalAmount
      return {
        ...curr,
        projectId: projId,
        ratePerSqft: nextRate,
        totalAmount: total,
      }
    })
  }

  function handleAreaChange(value: string) {
    const area = parseDigits(value) ?? 0
    const rate = parseDigits(draft.ratePerSqft) ?? 0
    setDraft((curr) => ({
      ...curr,
      areaSqft: value,
      totalAmount: area > 0 && rate > 0 ? String(area * rate) : curr.totalAmount,
    }))
  }

  function handleRateChange(value: string) {
    const rate = parseDigits(value) ?? 0
    const area = parseDigits(draft.areaSqft) ?? 0
    setDraft((curr) => ({
      ...curr,
      ratePerSqft: value,
      totalAmount: area > 0 && rate > 0 ? String(area * rate) : curr.totalAmount,
    }))
  }

  if (!isNew && !existing) {
    return (
      <PageFrame>
        <ErrorState
          title="Booking not found"
          description="The booking record could not be found."
          onRetry={() => navigate('/bookings')}
        />
      </PageFrame>
    )
  }

  const areaValue = parseDigits(draft.areaSqft) ?? 0
  const rateValue = parseDigits(draft.ratePerSqft) ?? 0
  const totalValue = parseDigits(draft.totalAmount) ?? 0
  const bookingAmtValue = parseDigits(draft.bookingAmount) ?? 0
  const balanceDue = Math.max(0, totalValue - bookingAmtValue)

  const isTokenExceeded = bookingAmtValue > totalValue && totalValue > 0

  const errors = {
    customerId: !draft.customerId ? 'Select a customer' : '',
    projectId: !draft.projectId ? 'Select a project' : '',
    unitNumber: draft.unitNumber.trim().length < 1 ? 'Enter the unit/plot number' : '',
    bookingDate: !draft.bookingDate ? 'Choose booking date' : '',
    totalAmount: totalValue > 0 ? '' : 'Enter valid sale amount',
    bookingAmount: isTokenExceeded
      ? "Token can't be more than the sale amount"
      : bookingAmtValue >= 0
      ? ''
      : 'Enter token amount',
  }

  const show = (field: keyof typeof errors) => (touched ? errors[field] : null)

  const selectedCustomer = customers.find((c) => c.id === draft.customerId)
  const selectedProject = projects.find((p) => p.id === draft.projectId)

  function handleStep1Continue() {
    setTouched(true)
    if (errors.customerId || errors.projectId || errors.unitNumber || errors.bookingDate) {
      toast.error('Please complete the required allotment fields')
      return
    }
    setStep(2)
  }

  function save() {
    setTouched(true)
    if (Object.values(errors).some(Boolean)) {
      toast.error('Please correct errors before saving')
      return
    }

    const payload = {
      customerId: draft.customerId,
      customerName: selectedCustomer ? selectedCustomer.name : 'Unknown Customer',
      customerPhone: selectedCustomer ? selectedCustomer.phone : '',
      projectId: draft.projectId,
      projectName: selectedProject ? selectedProject.name : 'Unknown Project',
      unitNumber: draft.unitNumber.trim(),
      bookingDate: draft.bookingDate,
      areaSqft: areaValue,
      ratePerSqft: rateValue,
      totalAmount: totalValue,
      bookingAmount: bookingAmtValue,
      paymentMode: draft.paymentMode,
      status: draft.status,
      handoverDate: draft.handoverDate,
      notes: draft.notes.trim(),
    }

    if (existing) {
      updateBooking(existing.id, payload)
      toast.success('Booking updated successfully')
    } else {
      addBooking(payload)
      toast.success('Property booking confirmed')
    }
    navigate('/bookings')
  }

  const code = existing?.bookingCode ?? peekBookingCode()

  return (
    <PageFrame>
      <div className="mx-auto max-w-xl space-y-5">
        {/* Top App Bar */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => (step === 2 ? setStep(1) : navigate('/bookings'))}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-foreground transition hover:bg-muted active:scale-95 cursor-pointer"
              aria-label="Back"
            >
              <ArrowLeft size={16} />
            </button>
            <div>
              <h1 className="text-base sm:text-lg font-semibold tracking-tight text-foreground">
                {existing ? `Edit booking (${code})` : 'New booking'}
              </h1>
            </div>
          </div>
          <span className="rounded-md bg-primary-soft px-2.5 py-1 font-mono text-xs font-medium text-primary">
            {code}
          </span>
        </div>

        {/* Step Indicator */}
        <StepProgress
          currentStep={step}
          totalSteps={2}
          stepTitle={step === 1 ? 'Customer & unit' : 'Payment'}
        />

        {/* STEP 1: Customer & Unit Allotment */}
        {step === 1 && (
          <div className="space-y-4">
            <Select
              label="Customer"
              required
              value={draft.customerId}
              options={customers.map((c) => ({
                value: c.id,
                label: c.name,
                description: `${c.customerCode || 'CUST'} · ${c.phone}`,
              }))}
              onChange={(v) => setDraft((curr) => ({ ...curr, customerId: v }))}
              error={show('customerId')}
              placeholder="Select registered customer..."
            />

            <Select
              label="Project"
              required
              value={draft.projectId}
              options={projects.map((p) => ({
                value: p.id,
                label: p.name,
                description: p.address,
              }))}
              onChange={handleProjectChange}
              error={show('projectId')}
              placeholder="Select project site..."
            />

            <Input
              label="Unit / plot"
              required
              name="unitNumber"
              placeholder="e.g. A-204 · 3BHK"
              value={draft.unitNumber}
              error={show('unitNumber')}
              onChange={(e) => setDraft((c) => ({ ...c, unitNumber: e.target.value }))}
              leftIcon={<Home size={18} />}
            />

            <DateField
              label="Booking date"
              required
              value={draft.bookingDate}
              onChange={(v) => setDraft((c) => ({ ...c, bookingDate: v }))}
              error={show('bookingDate')}
            />

            {/* Area & Rate Grid */}
            <div className="grid grid-cols-2 gap-3.5">
              <Input
                label="Area (sq ft)"
                type="number"
                placeholder="1,450"
                value={draft.areaSqft}
                onChange={(e) => handleAreaChange(e.target.value)}
              />

              <MoneyField
                label="Rate per sq ft"
                value={draft.ratePerSqft}
                onChange={handleRateChange}
                placeholder="5,800"
              />
            </div>

            {/* Selected Unit Live Preview Card */}
            {draft.unitNumber && (
              <div className="flex items-center justify-between rounded-xl border border-primary/20 bg-primary-soft/40 p-4 shadow-xs">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                    <Building2 size={18} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-xs sm:text-sm text-foreground">{draft.unitNumber}</p>
                      <span className="inline-flex items-center rounded-full bg-success-soft px-2 py-0.5 text-[10px] font-medium text-success border border-success/30">
                        • Available
                      </span>
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-0.5">
                      {draft.areaSqft ? `${draft.areaSqft} sq ft` : 'Standard layout'} · {selectedProject?.name || 'Site'}
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <p className="text-xs sm:text-sm font-semibold font-mono tabular-nums text-primary">
                    {totalValue > 0 ? formatInr(totalValue) : '—'}
                  </p>
                </div>
              </div>
            )}

            {/* Sticky Bottom Actions */}
            <div className="sticky bottom-0 z-20 -mx-4 -mb-4 mt-6 flex items-center gap-3 border-t border-border bg-card/95 px-4 py-3 backdrop-blur-md">
              <button
                type="button"
                onClick={() => navigate('/bookings')}
                className="flex-1 h-10 sm:h-11 rounded-lg sm:rounded-xl border border-border bg-card font-medium text-xs sm:text-sm text-foreground transition hover:bg-muted active:scale-95 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleStep1Continue}
                className="flex-2 h-10 sm:h-11 items-center justify-center gap-2 rounded-lg sm:rounded-xl bg-primary px-5 font-medium text-xs sm:text-sm text-primary-foreground shadow-xs transition hover:opacity-90 active:scale-95 cursor-pointer flex"
              >
                <span>Continue</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: Payment & Commercial Terms */}
        {step === 2 && (
          <div className="space-y-4">
            <MoneyField
              label="Sale amount"
              required
              value={draft.totalAmount}
              onChange={(v) => setDraft((c) => ({ ...c, totalAmount: v }))}
              placeholder="85,00,000"
              error={show('totalAmount')}
            />

            <MoneyField
              label="Token amount"
              required
              value={draft.bookingAmount}
              onChange={(v) => setDraft((c) => ({ ...c, bookingAmount: v }))}
              placeholder="5,00,000"
              error={show('bookingAmount')}
              hint={bookingAmtValue > 0 ? `${formatInr(bookingAmtValue)} received as advance` : undefined}
            />

            {/* Payment Plan / Mode Radio Cards */}
            <div>
              <label className="block text-xs font-semibold text-foreground mb-1.5">Payment plan *</label>
              <div className="space-y-2">
                <RadioCard
                  title="Full payment"
                  description="Pay everything at registration"
                  selected={draft.paymentMode === 'Bank Transfer'}
                  onClick={() => setDraft((c) => ({ ...c, paymentMode: 'Bank Transfer' }))}
                />

                <RadioCard
                  title="Installments"
                  description="Milestone and monthly construction linked payments"
                  selected={draft.paymentMode === 'Cheque'}
                  onClick={() => setDraft((c) => ({ ...c, paymentMode: 'Cheque' }))}
                />

                <RadioCard
                  title="Bank loan"
                  description="Disbursed in stages by approved housing finance"
                  selected={draft.paymentMode === 'UPI'}
                  onClick={() => setDraft((c) => ({ ...c, paymentMode: 'UPI' }))}
                />
              </div>
            </div>

            {/* Balance Summary Box */}
            <div className="rounded-xl border border-border bg-card p-4 shadow-xs">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-[11px] font-medium text-muted-foreground">Balance after token</p>
                  <p className="mt-1 text-base sm:text-lg font-semibold font-mono tabular-nums text-foreground">
                    {formatInr(balanceDue)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-medium text-muted-foreground">Token received</p>
                  <p className="mt-1 text-base sm:text-lg font-semibold font-mono tabular-nums text-primary">
                    {formatInr(bookingAmtValue)}
                  </p>
                </div>
              </div>
            </div>

            <Select
              label="Booking status"
              required
              options={statusOptions}
              value={draft.status}
              onChange={(v) => setDraft((c) => ({ ...c, status: v as BookingStatus }))}
            />

            <DateField
              label="Target handover date"
              optional
              value={draft.handoverDate}
              onChange={(v) => setDraft((c) => ({ ...c, handoverDate: v }))}
            />

            <Textarea
              label="Terms & car parking notes"
              optional
              value={draft.notes}
              onChange={(e) => setDraft((c) => ({ ...c, notes: e.target.value }))}
              placeholder="Parking slot allotment, payment milestones, agreement remarks..."
              rows={2}
            />

            {/* Sticky Bottom Actions */}
            <div className="sticky bottom-0 z-20 -mx-4 -mb-4 mt-6 flex items-center gap-3 border-t border-border bg-card/95 px-4 py-3 backdrop-blur-md">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="flex-1 h-10 sm:h-11 rounded-lg sm:rounded-xl border border-border bg-card font-medium text-xs sm:text-sm text-foreground transition hover:bg-muted active:scale-95 cursor-pointer"
              >
                Back
              </button>
              <button
                type="button"
                onClick={save}
                className="flex-2 h-10 sm:h-11 items-center justify-center gap-2 rounded-lg sm:rounded-xl bg-primary px-5 font-medium text-xs sm:text-sm text-primary-foreground shadow-xs transition hover:opacity-90 active:scale-95 cursor-pointer flex"
              >
                <span>{existing ? 'Save changes' : 'Confirm booking'}</span>
                <Check size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </PageFrame>
  )
}
