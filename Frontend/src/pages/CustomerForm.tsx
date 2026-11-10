import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Check, User } from 'lucide-react'
import { toast } from 'sonner'
import { ErrorState, PageFrame } from '@/components/ui/empty-state'
import { DateField, Input, PhoneField, TextArea } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { useData } from '@/context/DataContext'
import { peekCustomerCode } from '@/lib/db'
import { isEmailValid, isPhoneValid } from '@/lib/validation'
import type { Customer, CustomerStatus, FollowUpType } from '@/types'

type Draft = {
  name: string
  email: string
  phone: string
  address: string
  city: string
  referredBy: string
  referredPhone: string
  additionalNotes: string
  status: CustomerStatus
}

const emptyDraft: Draft = {
  name: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  referredBy: '',
  referredPhone: '',
  additionalNotes: '',
  status: 'Lead',
}

const statusOptions: { value: CustomerStatus; label: string }[] = [
  { value: 'Lead', label: 'Lead' },
  { value: 'Prospect', label: 'Prospect' },
  { value: 'Active', label: 'Active' },
  { value: 'Inactive', label: 'Inactive' },
]

const followUpTypeOptions: { value: FollowUpType; label: string }[] = [
  { value: 'Call', label: 'Phone Call' },
  { value: 'Meeting', label: 'In-person Meeting' },
  { value: 'Site Visit', label: 'Site Visit' },
  { value: 'WhatsApp', label: 'WhatsApp Message' },
  { value: 'Email', label: 'Email Correspondence' },
]

function toDraft(customer: Customer): Draft {
  return {
    name: customer.name,
    email: customer.email,
    phone: customer.phone,
    address: customer.address,
    city: customer.city,
    referredBy: customer.referredBy,
    referredPhone: customer.referredPhone,
    additionalNotes: customer.additionalNotes,
    status: customer.status,
  }
}

export function CustomerForm() {
  const { id } = useParams()
  const isNew = !id
  const navigate = useNavigate()
  const { customers, addCustomer, updateCustomer, addFollowUp } = useData()
  const existing = customers.find((c) => c.id === id)
  const [draft, setDraft] = useState<Draft>(() => (existing ? toDraft(existing) : emptyDraft))
  const [touched, setTouched] = useState(false)

  // Follow-up scheduling state
  const [scheduleFollowUp, setScheduleFollowUp] = useState(isNew)
  const [followUpDate, setFollowUpDate] = useState(() => new Date(Date.now() + 86400000).toISOString().slice(0, 10))
  const [followUpTime, setFollowUpTime] = useState('11:00 AM')
  const [followUpType, setFollowUpType] = useState<FollowUpType>('Call')
  const [followUpDiscussion, setFollowUpDiscussion] = useState('')
  const [followUpNextAction, setFollowUpNextAction] = useState('')

  useEffect(() => {
    const match = customers.find((c) => c.id === id)
    setDraft(match ? toDraft(match) : emptyDraft)
    setTouched(false)
  }, [id, customers])

  if (!isNew && !existing) {
    return (
      <PageFrame>
        <ErrorState
          title="Customer not found"
          description="This customer record does not exist in the workspace."
          onRetry={() => navigate('/customers')}
        />
      </PageFrame>
    )
  }

  const errors = {
    name: draft.name.trim().length < 2 ? 'Enter customer full name.' : '',
    email: draft.email.trim() && !isEmailValid(draft.email) ? 'Enter a valid email address.' : '',
    phone: !draft.phone.trim()
      ? 'Enter mobile number.'
      : !isPhoneValid(draft.phone.trim())
        ? 'Enter a valid 10-digit mobile number.'
        : '',
    city: draft.city.trim().length < 2 ? 'Enter city.' : '',
    address: draft.address.trim().length < 3 ? 'Enter customer address.' : '',
    referredPhone:
      draft.referredPhone.trim() && !isPhoneValid(draft.referredPhone.trim())
        ? 'Enter a valid 10-digit phone number.'
        : '',
  }

  const show = (field: keyof typeof errors) => (touched ? errors[field] : null)

  function save() {
    setTouched(true)
    if (Object.values(errors).some(Boolean)) return

    const payload = {
      name: draft.name.trim(),
      email: draft.email.trim(),
      phone: draft.phone.trim(),
      address: draft.address.trim(),
      city: draft.city.trim(),
      referredBy: draft.referredBy.trim(),
      referredPhone: draft.referredPhone.trim(),
      additionalNotes: draft.additionalNotes.trim(),
      status: draft.status,
    }

    if (existing) {
      updateCustomer(existing.id, payload)
      if (scheduleFollowUp && followUpDate) {
        addFollowUp({
          customerId: existing.id,
          customerName: payload.name,
          customerPhone: payload.phone,
          date: followUpDate,
          time: followUpTime || '11:00 AM',
          type: followUpType,
          status: 'Scheduled',
          discussion: followUpDiscussion.trim() || 'Scheduled customer follow-up',
          nextAction: followUpNextAction.trim() || 'Follow up with customer',
        })
        toast.success('Customer updated & follow-up scheduled')
      } else {
        toast.success('Customer updated successfully')
      }
    } else {
      const created = addCustomer(payload)
      if (scheduleFollowUp && followUpDate) {
        addFollowUp({
          customerId: created.id,
          customerName: created.name,
          customerPhone: created.phone,
          date: followUpDate,
          time: followUpTime || '11:00 AM',
          type: followUpType,
          status: 'Scheduled',
          discussion: followUpDiscussion.trim() || 'Initial customer consultation',
          nextAction: followUpNextAction.trim() || 'Follow up with customer',
        })
        toast.success('Customer added & follow-up scheduled')
      } else {
        toast.success('Customer added successfully')
      }
    }

    navigate('/customers')
  }

  const code = existing?.customerCode ?? peekCustomerCode()

  return (
    <PageFrame>
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/customers')}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-foreground transition hover:bg-muted active:scale-95 cursor-pointer"
            aria-label="Back"
          >
            <ArrowLeft size={16} />
          </button>
          <div>
            <h1 className="text-base sm:text-lg font-semibold tracking-tight text-foreground">
              {existing ? `Edit customer (${code})` : 'New customer'}
            </h1>
            <p className="text-xs text-muted-foreground hidden sm:block">
              Register contact details, referral channel, and location
            </p>
          </div>
        </div>
        <span className="rounded-md bg-primary-soft px-2.5 py-1 font-mono text-xs font-medium text-primary">
          {code}
        </span>
      </div>

      <div className="mx-auto max-w-4xl space-y-4">
        {/* Customer Identity and Primary Contact Card */}
        <div className="rounded-xl border border-border bg-card p-4 sm:p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between border-b border-border pb-2.5">
            <div>
              <h2 className="text-xs sm:text-sm font-medium text-foreground">Basic information</h2>
              <p className="text-[11px] text-muted-foreground">Primary details and current lead stage.</p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="Customer Name"
              name="name"
              placeholder="e.g. Ramesh Kumar"
              value={draft.name}
              error={show('name')}
              onChange={(e) => setDraft((c) => ({ ...c, name: e.target.value }))}
              required
              leftIcon={<User size={16} />}
            />

            <Select
              label="Status / Stage"
              value={draft.status}
              options={statusOptions}
              onChange={(v) => setDraft((c) => ({ ...c, status: v as CustomerStatus }))}
            />

            <PhoneField
              label="Mobile Number"
              countryCode="+91"
              value={draft.phone}
              error={show('phone')}
              onChange={(val) =>
                setDraft((c) => ({ ...c, phone: val.replace(/\D/g, '').slice(0, 10) }))
              }
              required
            />

            <Input
              label="Email Address"
              name="email"
              type="email"
              placeholder="e.g. ramesh@example.com"
              value={draft.email}
              error={show('email')}
              onChange={(e) => setDraft((c) => ({ ...c, email: e.target.value }))}
            />
          </div>
        </div>

        {/* Location & Address Card */}
        <div className="rounded-xl border border-border bg-card p-4 sm:p-5 shadow-xs">
          <div className="mb-4 border-b border-border pb-2.5">
            <h2 className="text-xs sm:text-sm font-medium text-foreground">Address details</h2>
            <p className="text-[11px] text-muted-foreground">Location and billing/site delivery address.</p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Input
                label="City"
                name="city"
                placeholder="e.g. Bengaluru, Chennai, Hyderabad"
                value={draft.city}
                error={show('city')}
                onChange={(e) => setDraft((c) => ({ ...c, city: e.target.value }))}
                required
              />
            </div>

            <div className="sm:col-span-2">
              <TextArea
                label="Address"
                name="address"
                placeholder="House / Flat No, Street, Landmark, Area"
                value={draft.address}
                error={show('address')}
                onChange={(e) => setDraft((c) => ({ ...c, address: e.target.value }))}
                rows={3}
                required
              />
            </div>
          </div>
        </div>

        {/* Referral and Additional Notes Card */}
        <div className="rounded-xl border border-border bg-card p-4 sm:p-5 shadow-xs">
          <div className="mb-4 border-b border-border pb-2.5">
            <h2 className="text-xs sm:text-sm font-medium text-foreground">Referral & notes</h2>
            <p className="text-[11px] text-muted-foreground">Source attribution and customer requirements.</p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="Referred By"
              name="referredBy"
              placeholder="e.g. Suresh Patel, Social Media, Walk-in"
              value={draft.referredBy}
              onChange={(e) => setDraft((c) => ({ ...c, referredBy: e.target.value }))}
            />

            <Input
              label="Referred Phone Number"
              name="referredPhone"
              type="tel"
              placeholder="10-digit referrer phone"
              value={draft.referredPhone}
              error={show('referredPhone')}
              onChange={(e) =>
                setDraft((c) => ({ ...c, referredPhone: e.target.value.replace(/\D/g, '').slice(0, 10) }))
              }
            />

            <div className="sm:col-span-2">
              <TextArea
                label="Additional Notes"
                name="additionalNotes"
                placeholder="Project preferences, budget range, timeline, discussion points..."
                value={draft.additionalNotes}
                onChange={(e) => setDraft((c) => ({ ...c, additionalNotes: e.target.value }))}
                rows={4}
              />
            </div>
          </div>
        </div>

        {/* Follow-up Scheduling Card */}
        <div className="rounded-xl border border-border bg-card p-4 sm:p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between border-b border-border pb-2.5">
            <div>
              <h2 className="text-xs sm:text-sm font-medium text-foreground">Follow-up schedule</h2>
              <p className="text-[11px] text-muted-foreground">Plan the next interaction, call, or site meeting.</p>
            </div>
            <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-foreground">
              <input
                type="checkbox"
                checked={scheduleFollowUp}
                onChange={(e) => setScheduleFollowUp(e.target.checked)}
                className="size-4 rounded border-border text-primary focus:ring-primary accent-primary"
              />
              <span>Schedule follow-up</span>
            </label>
          </div>

          {scheduleFollowUp ? (
            <div className="grid gap-3 sm:grid-cols-2 pt-1">
              <DateField
                label="Follow-up Date"
                value={followUpDate}
                onChange={setFollowUpDate}
                required
              />

              <Input
                label="Time"
                name="followUpTime"
                placeholder="e.g. 11:00 AM, 03:30 PM"
                value={followUpTime}
                onChange={(e) => setFollowUpTime(e.target.value)}
              />

              <Select
                label="Interaction Type"
                value={followUpType}
                options={followUpTypeOptions}
                onChange={(v) => setFollowUpType(v as FollowUpType)}
              />

              <Input
                label="Next Action / Deliverable"
                name="followUpNextAction"
                placeholder="e.g. Send quotation, Share floor plans"
                value={followUpNextAction}
                onChange={(e) => setFollowUpNextAction(e.target.value)}
              />

              <div className="sm:col-span-2">
                <TextArea
                  label="Discussion Summary / Agenda"
                  name="followUpDiscussion"
                  placeholder="Key discussion points, customer questions, or meeting agenda..."
                  value={followUpDiscussion}
                  onChange={(e) => setFollowUpDiscussion(e.target.value)}
                  rows={3}
                />
              </div>
            </div>
          ) : (
            <p className="text-xs text-muted-foreground py-2">
              No initial follow-up will be scheduled now. You can log one anytime from the customer profile or Follow-ups page.
            </p>
          )}
        </div>

        {/* Sticky Bottom Action Buttons */}
        <div className="sticky bottom-0 z-20 -mx-4 -mb-4 mt-6 flex items-center gap-3 border-t border-border bg-card/95 px-4 py-3 backdrop-blur-md">
          <button
            type="button"
            onClick={() => navigate('/customers')}
            className="flex-1 h-10 sm:h-11 rounded-lg sm:rounded-xl border border-border bg-card font-medium text-xs sm:text-sm text-foreground transition hover:bg-muted active:scale-95 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={save}
            className="flex-2 h-10 sm:h-11 items-center justify-center gap-2 rounded-lg sm:rounded-xl bg-primary px-5 font-medium text-xs sm:text-sm text-primary-foreground shadow-xs transition hover:opacity-90 active:scale-95 cursor-pointer flex"
          >
            <span>{existing ? 'Update customer' : 'Save customer'}</span>
            <Check size={16} />
          </button>
        </div>
      </div>
    </PageFrame>
  )
}
