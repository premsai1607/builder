import { ArrowLeft, ArrowRight, Check } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ErrorState, PageFrame } from '@/components/ui/empty-state'
import { DateField, Input, StepProgress, TextArea } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { useData } from '@/context/DataContext'
import { peekWorkerCode } from '@/lib/db'
import { formatInr, parseDigits } from '@/lib/format'
import { isAadhaarValid, isPhoneValid } from '@/lib/validation'
import type { Worker, WorkerStatus, WorkerTrade } from '@/types'

type Draft = {
  name: string
  phone: string
  trade: WorkerTrade
  dailyWage: string
  projectId: string
  aadhaar: string
  emergencyContact: string
  emergencyPhone: string
  address: string
  status: WorkerStatus
  joiningDate: string
}

const emptyDraft: Draft = {
  name: '',
  phone: '',
  trade: 'Mason',
  dailyWage: '',
  projectId: '',
  aadhaar: '',
  emergencyContact: '',
  emergencyPhone: '',
  address: '',
  status: 'Active',
  joiningDate: new Date().toISOString().slice(0, 10),
}

const tradeOptions: { value: WorkerTrade; label: string }[] = [
  { value: 'Mason', label: 'Mason (Mistri / Mason)' },
  { value: 'Carpenter', label: 'Carpenter (Shuttering / Woodwork)' },
  { value: 'Bar Bender', label: 'Bar Bender (Steel Fixer)' },
  { value: 'Painter', label: 'Painter' },
  { value: 'Electrician', label: 'Electrician' },
  { value: 'Plumber', label: 'Plumber' },
  { value: 'Tile Layer', label: 'Tile / Marble Layer' },
  { value: 'Welder', label: 'Welder / Fabricator' },
  { value: 'General Helper', label: 'General Helper / Site Laborer' },
]

const statusOptions: { value: WorkerStatus; label: string }[] = [
  { value: 'Active', label: 'Active on Site' },
  { value: 'On Leave', label: 'On Leave' },
  { value: 'Inactive', label: 'Inactive / Relieved' },
]

function toDraft(worker: Worker): Draft {
  return {
    name: worker.name,
    phone: worker.phone,
    trade: worker.trade,
    dailyWage: String(worker.dailyWage || ''),
    projectId: worker.projectId,
    aadhaar: worker.aadhaar,
    emergencyContact: worker.emergencyContact,
    emergencyPhone: worker.emergencyPhone,
    address: worker.address,
    status: worker.status,
    joiningDate: worker.joiningDate,
  }
}

export function WorkerForm() {
  const { id } = useParams()
  const isNew = !id
  const navigate = useNavigate()
  const { workers, projects, addWorker, updateWorker } = useData()

  const existing = workers.find((w) => w.id === id)
  const [draft, setDraft] = useState<Draft>(() => (existing ? toDraft(existing) : emptyDraft))
  const [touched, setTouched] = useState(false)
  const [step, setStep] = useState<1 | 2>(1)

  useEffect(() => {
    if (existing) {
      setDraft(toDraft(existing))
    } else {
      setDraft((curr) => ({
        ...curr,
        projectId: curr.projectId || projects[0]?.id || '',
      }))
    }
  }, [id, existing, projects])

  if (!isNew && !existing) {
    return (
      <PageFrame>
        <ErrorState
          title="Worker not found"
          description="This worker record could not be found."
          onRetry={() => navigate('/workers')}
        />
      </PageFrame>
    )
  }

  const wageValue = parseDigits(draft.dailyWage) ?? 0

  const errors = {
    name: draft.name.trim().length < 2 ? 'Enter worker full name.' : '',
    phone: !draft.phone.trim()
      ? 'Enter mobile number.'
      : !isPhoneValid(draft.phone.trim())
        ? 'Enter a valid 10-digit mobile number.'
        : '',
    dailyWage: wageValue > 0 ? '' : 'Enter daily wage rate (₹/day).',
    aadhaar:
      draft.aadhaar.trim() && !isAadhaarValid(draft.aadhaar.trim())
        ? 'Enter a valid 12-digit Aadhaar number.'
        : '',
    emergencyPhone:
      draft.emergencyPhone.trim() && !isPhoneValid(draft.emergencyPhone.trim())
        ? 'Enter a valid 10-digit phone number.'
        : '',
  }

  const show = (field: keyof typeof errors) => (touched ? errors[field] : null)

  function save() {
    setTouched(true)
    if (Object.values(errors).some(Boolean)) return

    const proj = projects.find((p) => p.id === draft.projectId)

    const payload = {
      name: draft.name.trim(),
      phone: draft.phone.trim(),
      trade: draft.trade,
      dailyWage: wageValue,
      projectId: draft.projectId,
      projectName: proj ? proj.name : 'Unassigned',
      aadhaar: draft.aadhaar.trim(),
      emergencyContact: draft.emergencyContact.trim(),
      emergencyPhone: draft.emergencyPhone.trim(),
      address: draft.address.trim(),
      status: draft.status,
      joiningDate: draft.joiningDate,
    }

    if (existing) {
      updateWorker(existing.id, payload)
      toast.success('Worker details updated successfully')
    } else {
      addWorker(payload)
      toast.success('Worker registered successfully')
    }

    navigate('/workers')
  }

  function nextStep() {
    setTouched(true)
    if (errors.name || errors.phone || errors.dailyWage) return
    setTouched(false)
    setStep(2)
  }

  const code = existing?.workerCode ?? peekWorkerCode()

  return (
    <PageFrame>
      <div className="mx-auto max-w-xl space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => (step === 2 ? setStep(1) : navigate('/workers'))}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-foreground transition hover:bg-muted active:scale-95 cursor-pointer"
              aria-label="Back"
            >
              <ArrowLeft size={16} />
            </button>
            <h1 className="text-base sm:text-lg font-semibold tracking-tight text-foreground">
              {existing ? `Edit Worker (${code})` : 'Register Worker'}
            </h1>
          </div>
          <span className="rounded-md bg-primary-soft px-2.5 py-1 font-mono text-xs font-medium text-primary">
            {code}
          </span>
        </div>

        <StepProgress
          currentStep={step}
          totalSteps={2}
          stepTitle={step === 1 ? 'Basic, trade & wage' : 'KYC & emergency contact'}
        />

        {step === 1 && (
          <div className="rounded-xl border border-border bg-card p-5 shadow-xs space-y-4">
            <Input
              label="Worker Full Name"
              name="name"
              placeholder="e.g. Ramesh Mistri"
              value={draft.name}
              error={show('name')}
              onChange={(e) => setDraft((c) => ({ ...c, name: e.target.value }))}
              required
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <Select
                label="Skill / Trade"
                value={draft.trade}
                options={tradeOptions}
                onChange={(v) => setDraft((c) => ({ ...c, trade: v as WorkerTrade }))}
              />

              <Select
                label="Work Status"
                value={draft.status}
                options={statusOptions}
                onChange={(v) => setDraft((c) => ({ ...c, status: v as WorkerStatus }))}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Mobile Number"
                name="phone"
                type="tel"
                placeholder="10-digit mobile number"
                value={draft.phone}
                error={show('phone')}
                onChange={(e) =>
                  setDraft((c) => ({ ...c, phone: e.target.value.replace(/\D/g, '').slice(0, 10) }))
                }
                required
              />

              <Input
                label="Daily Wage Rate (₹ / day)"
                name="dailyWage"
                type="number"
                placeholder="e.g. 950"
                value={draft.dailyWage}
                error={show('dailyWage')}
                onChange={(e) => setDraft((c) => ({ ...c, dailyWage: e.target.value }))}
                hint={wageValue > 0 ? `${formatInr(wageValue)} per day` : undefined}
                required
              />
            </div>

            <Select
              label="Assigned Construction Project"
              value={draft.projectId}
              options={[
                { value: '', label: 'Unassigned / General Pool' },
                ...projects.map((p) => ({ value: p.id, label: `${p.name} (${p.address})` })),
              ]}
              onChange={(v) => setDraft((c) => ({ ...c, projectId: v }))}
            />
          </div>
        )}

        {step === 2 && (
          <div className="rounded-xl border border-border bg-card p-5 shadow-xs space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <DateField
                label="Joining / Registration Date"
                value={draft.joiningDate}
                onChange={(v) => setDraft((c) => ({ ...c, joiningDate: v }))}
              />

              <Input
                label="Aadhaar Card Number (12 Digits)"
                name="aadhaar"
                placeholder="e.g. 482910394857"
                value={draft.aadhaar}
                error={show('aadhaar')}
                onChange={(e) =>
                  setDraft((c) => ({ ...c, aadhaar: e.target.value.replace(/\D/g, '').slice(0, 12) }))
                }
              />

              <Input
                label="Emergency Contact Person"
                name="emergencyContact"
                placeholder="e.g. Sunita Devi (Wife)"
                value={draft.emergencyContact}
                onChange={(e) => setDraft((c) => ({ ...c, emergencyContact: e.target.value }))}
              />

              <Input
                label="Emergency Phone Number"
                name="emergencyPhone"
                type="tel"
                placeholder="10-digit emergency phone"
                value={draft.emergencyPhone}
                error={show('emergencyPhone')}
                onChange={(e) =>
                  setDraft((c) => ({ ...c, emergencyPhone: e.target.value.replace(/\D/g, '').slice(0, 10) }))
                }
              />
            </div>

            <TextArea
              label="Native Address / Hometown / Labor Camp"
              name="address"
              placeholder="Village, District, State or on-site labor camp block"
              value={draft.address}
              onChange={(e) => setDraft((c) => ({ ...c, address: e.target.value }))}
              rows={3}
            />
          </div>
        )}

        <div className="sticky bottom-0 z-20 -mx-4 -mb-4 mt-6 flex items-center gap-3 border-t border-border bg-card/95 px-4 py-3 backdrop-blur-md">
          {step === 1 ? (
            <>
              <button
                type="button"
                onClick={() => navigate('/workers')}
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
                <span>{existing ? 'Update Worker' : 'Register Worker'}</span>
                <Check size={16} />
              </button>
            </>
          )}
        </div>
      </div>
    </PageFrame>
  )
}
