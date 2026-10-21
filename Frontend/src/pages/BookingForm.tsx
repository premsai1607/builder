import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { ErrorState, PageFrame } from '@/components/ui/empty-state'
import { DateField, Input, TextArea } from '@/components/ui/input'
import { PageHeader } from '@/components/ui/page-header'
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
  { value: 'Token Paid', label: 'Token Paid' },
  { value: 'Confirmed', label: 'Confirmed' },
  { value: 'Agreement Done', label: 'Agreement Done' },
  { value: 'Cancelled', label: 'Cancelled' },
]

const paymentModeOptions: { value: PaymentMode; label: string }[] = [
  { value: 'Bank Transfer', label: 'Bank Transfer / NEFT / RTGS' },
  { value: 'Cheque', label: 'Cheque' },
  { value: 'UPI', label: 'UPI' },
  { value: 'Cash', label: 'Cash' },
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
    handoverDate: booking.handoverDate,
    notes: booking.notes,
  }
}

export function BookingForm() {
  const { id } = useParams()
  const isNew = !id
  const navigate = useNavigate()
  const { customers, projects, bookings, addBooking, updateBooking } = useData()

  const existing = bookings.find((b) => b.id === id)
  const [draft, setDraft] = useState<Draft>(() => (existing ? toDraft(existing) : emptyDraft))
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

  const errors = {
    customerId: !draft.customerId ? 'Select a customer.' : '',
    projectId: !draft.projectId ? 'Select a project.' : '',
    unitNumber: draft.unitNumber.trim().length < 2 ? 'Enter the unit/plot/villa number.' : '',
    bookingDate: !draft.bookingDate ? 'Choose booking date.' : '',
    areaSqft: areaValue > 0 ? '' : 'Enter valid super built-up/plot area.',
    ratePerSqft: rateValue > 0 ? '' : 'Enter rate per sq ft.',
    totalAmount: totalValue > 0 ? '' : 'Enter total agreed cost.',
    bookingAmount: bookingAmtValue > 0 ? '' : 'Enter booking or token amount paid.',
  }

  const show = (field: keyof typeof errors) => (touched ? errors[field] : null)

  function save() {
    setTouched(true)
    if (Object.values(errors).some(Boolean)) return

    const cust = customers.find((c) => c.id === draft.customerId)
    const proj = projects.find((p) => p.id === draft.projectId)

    const payload = {
      customerId: draft.customerId,
      customerName: cust ? cust.name : 'Unknown Customer',
      customerPhone: cust ? cust.phone : '',
      projectId: draft.projectId,
      projectName: proj ? proj.name : 'Unknown Project',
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
      toast.success('Unit booking confirmed and saved')
    }

    navigate('/bookings')
  }

  const code = existing?.bookingCode ?? peekBookingCode()

  return (
    <PageFrame>
      <PageHeader
        title={existing ? `Edit Booking (${code})` : 'New Property Booking'}
        description="Record unit allotment, agreed area, rate per sq ft, booking token, and payment terms."
      >
        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={() => navigate('/bookings')}>
            Cancel
          </Button>
          <Button onClick={save}>{existing ? 'Save changes' : 'Confirm Booking'}</Button>
        </div>
      </PageHeader>

      <div className="mx-auto max-w-4xl space-y-6">
        {/* Customer & Project Allotment Card */}
        <div className="rounded-xl border border-border bg-card p-6 shadow-xs">
          <div className="mb-5 flex items-center justify-between border-b border-border pb-3">
            <div>
              <h2 className="text-base font-semibold text-foreground">Allotment Details</h2>
              <p className="text-xs text-muted-foreground">Select customer, development project, and unit specification.</p>
            </div>
            <span className="rounded-md bg-muted px-2.5 py-1 text-xs font-mono font-medium text-muted-foreground">
              {code}
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="Customer"
              value={draft.customerId}
              options={customers.map((c) => ({
                value: c.id,
                label: `${c.name} (${c.customerCode}) • ${c.phone}`,
              }))}
              onChange={(v) => setDraft((curr) => ({ ...curr, customerId: v }))}
              error={show('customerId')}
              required
            />

            <Select
              label="Project"
              value={draft.projectId}
              options={projects.map((p) => ({
                value: p.id,
                label: `${p.name} (${p.address})`,
              }))}
              onChange={handleProjectChange}
              error={show('projectId')}
              required
            />

            <Input
              label="Unit / Plot / Villa No."
              name="unitNumber"
              placeholder="e.g. Villa 14B, Tower A - 804, Plot 32"
              value={draft.unitNumber}
              error={show('unitNumber')}
              onChange={(e) => setDraft((c) => ({ ...c, unitNumber: e.target.value }))}
              required
            />

            <DateField
              label="Booking Date"
              value={draft.bookingDate}
              onChange={(v) => setDraft((c) => ({ ...c, bookingDate: v }))}
              error={show('bookingDate')}
              required
            />
          </div>
        </div>

        {/* Pricing & Commercial Terms Card */}
        <div className="rounded-xl border border-border bg-card p-6 shadow-xs">
          <div className="mb-5 border-b border-border pb-3">
            <h2 className="text-base font-semibold text-foreground">Commercial & Area Calculations</h2>
            <p className="text-xs text-muted-foreground">Super built-up area, rate per sq ft, agreed total, and advance received.</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Area (sq ft)"
              name="areaSqft"
              type="number"
              placeholder="e.g. 2100"
              value={draft.areaSqft}
              error={show('areaSqft')}
              onChange={(e) => handleAreaChange(e.target.value)}
              required
            />

            <Input
              label="Rate per sq ft (₹)"
              name="ratePerSqft"
              type="number"
              placeholder="e.g. 7200"
              value={draft.ratePerSqft}
              error={show('ratePerSqft')}
              onChange={(e) => handleRateChange(e.target.value)}
              required
            />

            <Input
              label="Total Agreed Cost (₹)"
              name="totalAmount"
              type="number"
              placeholder="Total property value"
              value={draft.totalAmount}
              error={show('totalAmount')}
              onChange={(e) => setDraft((c) => ({ ...c, totalAmount: e.target.value }))}
              hint={totalValue > 0 ? formatInr(totalValue) : undefined}
              required
            />

            <Input
              label="Booking / Token Paid (₹)"
              name="bookingAmount"
              type="number"
              placeholder="Advance received"
              value={draft.bookingAmount}
              error={show('bookingAmount')}
              onChange={(e) => setDraft((c) => ({ ...c, bookingAmount: e.target.value }))}
              hint={bookingAmtValue > 0 ? formatInr(bookingAmtValue) : undefined}
              required
            />

            {/* Financial Summary Highlight Banner */}
            <div className="sm:col-span-2 rounded-xl bg-muted/60 p-4 border border-border">
              <div className="grid grid-cols-3 gap-3 text-center sm:text-left">
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">Total Value</p>
                  <p className="text-base font-bold text-foreground">{formatInr(totalValue)}</p>
                </div>
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-wider text-success">Token Paid</p>
                  <p className="text-base font-bold text-success">{formatInr(bookingAmtValue)}</p>
                </div>
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-wider text-primary-dark">Balance Due</p>
                  <p className="text-base font-bold text-primary-dark">{formatInr(balanceDue)}</p>
                </div>
              </div>
            </div>

            <Select
              label="Payment Mode"
              value={draft.paymentMode}
              options={paymentModeOptions}
              onChange={(v) => setDraft((c) => ({ ...c, paymentMode: v as PaymentMode }))}
            />

            <Select
              label="Booking Status"
              value={draft.status}
              options={statusOptions}
              onChange={(v) => setDraft((c) => ({ ...c, status: v as BookingStatus }))}
            />

            <div className="sm:col-span-2">
              <DateField
                label="Expected Handover Date"
                value={draft.handoverDate}
                onChange={(v) => setDraft((c) => ({ ...c, handoverDate: v }))}
                optional
              />
            </div>

            <div className="sm:col-span-2">
              <TextArea
                label="Terms, Car Parking & Special Notes"
                name="notes"
                placeholder="Car parking allotments, milestone payment schedule, specifications..."
                value={draft.notes}
                onChange={(e) => setDraft((c) => ({ ...c, notes: e.target.value }))}
                rows={3}
              />
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-3 pt-2 pb-8">
          <Button variant="secondary" onClick={() => navigate('/bookings')}>
            Cancel
          </Button>
          <Button onClick={save}>
            {existing ? 'Update Booking' : 'Confirm & Save Booking'}
          </Button>
        </div>
      </div>
    </PageFrame>
  )
}
