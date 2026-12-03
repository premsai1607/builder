import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check, User } from 'lucide-react'
import { toast } from 'sonner'
import { ErrorState, PageFrame } from '@/components/ui/empty-state'
import { DateField, Input, PhoneField, StepProgress, TextArea } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { useAuth } from '@/context/AuthContext'
import { useData } from '@/context/DataContext'
import { peekCustomerCode } from '@/lib/db'
import { isEmailValid, isPhoneValid } from '@/lib/validation'
import { tenantApi } from '@/services/tenantApi'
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
  const { isTenantUser, tenantSlug, tenantToken } = useAuth()
  const { customers, addCustomer, updateCustomer, addFollowUp } = useData()
  const existing = isTenantUser ? undefined : customers.find((c) => c.id === id)
  const [draft, setDraft] = useState<Draft>(() => (existing ? toDraft(existing) : emptyDraft))
  const [touched, setTouched] = useState(false)
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [loadingRecord, setLoadingRecord] = useState(Boolean(!isNew && isTenantUser))
  const [loadError, setLoadError] = useState(false)

  // Follow-up scheduling state
  const [scheduleFollowUp, setScheduleFollowUp] = useState(isNew)
  const [followUpDate, setFollowUpDate] = useState(() => new Date(Date.now() + 86400000).toISOString().slice(0, 10))
  const [followUpTime, setFollowUpTime] = useState('11:00 AM')
  const [followUpType, setFollowUpType] = useState<FollowUpType>('Call')
  const [followUpDiscussion, setFollowUpDiscussion] = useState('')
  const [followUpNextAction, setFollowUpNextAction] = useState('')

  useEffect(() => {
    if (isNew) {
      setDraft(emptyDraft)
      setTouched(false)
      setLoadingRecord(false)
      setLoadError(false)
      return
    }
    if (isTenantUser) {
      if (!id || !tenantSlug || !tenantToken) return
      let cancelled = false
      setLoadingRecord(true)
      setLoadError(false)
      tenantApi
        .getCustomer(tenantSlug, tenantToken, id)
        .then((item) => {
          if (cancelled) return
          setDraft({
            name: item.name || '',
            email: item.email || '',
            phone: item.phone || '',
            address: item.address || '',
            city: item.city || 'Hyderabad',
            referredBy: item.referredBy || '',
            referredPhone: item.referredPhone || '',
            additionalNotes: item.additionalNotes || '',
            status: emptyDraft.status,
          })
          setTouched(false)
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
    }
    const match = customers.find((c) => c.id === id)
    setDraft(match ? toDraft(match) : emptyDraft)
    setTouched(false)
  }, [id, isNew, isTenantUser, tenantSlug, tenantToken, customers])

  if (!isNew && loadingRecord) {
    return (
      <PageFrame>
        <div className="rounded-xl bg-card p-6 border border-border shadow-card text-sm text-muted-foreground">
          Loading customer...
        </div>
      </PageFrame>
    )
  }

  if (!isNew && (isTenantUser ? loadError : !existing)) {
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

  async function save() {
    setTouched(true)
    if (Object.values(errors).some(Boolean)) return

    if (isTenantUser) {
      if (!isNew) {
        toast.info('Customer editing is not supported by the server API yet.')
        navigate('/customers')
        return
      }
      try {
        await tenantApi.createCustomer(tenantSlug ?? undefined, tenantToken ?? undefined, {
          name: draft.name.trim(),
          email: draft.email.trim(),
          phone: draft.phone.trim(),
          address: draft.address.trim(),
          city: draft.city.trim(),
          referredBy: draft.referredBy.trim(),
          referredPhone: draft.referredPhone.trim(),
          additionalNotes: draft.additionalNotes.trim(),
        })
        toast.success('Customer added successfully')
        navigate('/customers')
      } catch (err: any) {
        toast.error(err.message || 'Failed to add customer')
      }
      return
    }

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

  function nextStep() {
    setTouched(true)
    if (step === 1 && (errors.name || errors.phone || errors.email)) return
    if (step === 2 && (errors.city || errors.address || errors.referredPhone)) return
    setTouched(false)
    setStep((s) => (s === 1 ? 2 : 3))
  }

  const code = existing?.customerCode ?? peekCustomerCode()

  return (
    <PageFrame>
      <div className="mx-auto max-w-xl space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => (step > 1 ? setStep((s) => (s === 3 ? 2 : 1)) : navigate('/customers'))}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-foreground transition hover:bg-muted active:scale-95 cursor-pointer"
              aria-label="Back"
            >
              <ArrowLeft size={16} />
            </button>
            <h1 className="text-base sm:text-lg font-semibold tracking-tight text-foreground">
              {existing ? `Edit customer (${code})` : 'New customer'}
            </h1>
          </div>
          <span className="rounded-md bg-primary-soft px-2.5 py-1 font-mono text-xs font-medium text-primary">
            {code}
          </span>
        </div>

        <StepProgress
          currentStep={step}
          totalSteps={3}
          stepTitle={step === 1 ? 'Basic & contact' : step === 2 ? 'Address & referral' : 'Follow-up'}
        />

        {step === 1 && (
          <div className="rounded-xl border border-border bg-card p-5 shadow-xs space-y-4">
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
        )}

        {step === 2 && (
          <div className="rounded-xl border border-border bg-card p-5 shadow-xs space-y-4">
            <Input
              label="City"
              name="city"
              placeholder="e.g. Bengaluru, Chennai, Hyderabad"
              value={draft.city}
              error={show('city')}
              onChange={(e) => setDraft((c) => ({ ...c, city: e.target.value }))}
              required
            />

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

            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                label="Referred By"
                name="referredBy"
                placeholder="e.g. Suresh Patel, Walk-in"
                value={draft.referredBy}
                onChange={(e) => setDraft((c) => ({ ...c, referredBy: e.target.value }))}
              />

              <Input
                label="Referred Phone"
                name="referredPhone"
                type="tel"
                placeholder="10-digit phone"
                value={draft.referredPhone}
                error={show('referredPhone')}
                onChange={(e) =>
                  setDraft((c) => ({ ...c, referredPhone: e.target.value.replace(/\D/g, '').slice(0, 10) }))
                }
              />
            </div>

            <TextArea
              label="Additional Notes"
              name="additionalNotes"
              placeholder="Project preferences, budget range, timeline..."
              value={draft.additionalNotes}
              onChange={(e) => setDraft((c) => ({ ...c, additionalNotes: e.target.value }))}
              rows={3}
            />
          </div>
        )}

        {step === 3 && (
          <div className="rounded-xl border border-border bg-card p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h2 className="text-xs sm:text-sm font-medium text-foreground">Follow-up schedule</h2>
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
                  placeholder="e.g. 11:00 AM"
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
                  label="Next Action"
                  name="followUpNextAction"
                  placeholder="e.g. Send quotation"
                  value={followUpNextAction}
                  onChange={(e) => setFollowUpNextAction(e.target.value)}
                />

                <div className="sm:col-span-2">
                  <TextArea
                    label="Discussion Summary"
                    name="followUpDiscussion"
                    placeholder="Key discussion points..."
                    value={followUpDiscussion}
                    onChange={(e) => setFollowUpDiscussion(e.target.value)}
                    rows={3}
                  />
                </div>
              </div>
            ) : (
              <p className="text-xs text-muted-foreground py-2">
                Skip scheduling a follow-up for now, or toggle above to schedule one.
              </p>
            )}
          </div>
        )}

        <div className="sticky bottom-0 z-20 -mx-4 -mb-4 mt-6 flex items-center gap-3 border-t border-border bg-card/95 px-4 py-3 backdrop-blur-md">
          {step === 1 ? (
            <button
              type="button"
              onClick={() => navigate('/customers')}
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
              <span>{existing ? 'Update customer' : 'Save customer'}</span>
              <Check size={16} />
            </button>
          )}
        </div>
      </div>
    </PageFrame>
  )
}
