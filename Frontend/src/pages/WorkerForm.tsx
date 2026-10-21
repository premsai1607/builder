import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { ErrorState, PageFrame } from '@/components/ui/empty-state'
import { DateField, Input, TextArea } from '@/components/ui/input'
import { PageHeader } from '@/components/ui/page-header'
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

  const code = existing?.workerCode ?? peekWorkerCode()

  return (
    <PageFrame>
      <PageHeader
        title={existing ? `Edit Worker (${code})` : 'Register New Site Worker'}
        description="Add tradesman, skill/craft, daily wage rate, site assignment, and emergency contact details."
      >
        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={() => navigate('/workers')}>
            Cancel
          </Button>
          <Button onClick={save}>{existing ? 'Save changes' : 'Register Worker'}</Button>
        </div>
      </PageHeader>

      <div className="mx-auto max-w-4xl space-y-6">
        {/* Basic & Trade Information Card */}
        <div className="rounded-xl border border-border bg-card p-6 shadow-xs">
          <div className="mb-5 flex items-center justify-between border-b border-border pb-3">
            <div>
              <h2 className="text-base font-semibold text-foreground">Basic Profile & Skill</h2>
              <p className="text-xs text-muted-foreground">Worker identity, trade skill, and mobile contact.</p>
            </div>
            <span className="rounded-md bg-muted px-2.5 py-1 text-xs font-mono font-medium text-muted-foreground">
              {code}
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Worker Full Name"
              name="name"
              placeholder="e.g. Ramesh Mistri"
              value={draft.name}
              error={show('name')}
              onChange={(e) => setDraft((c) => ({ ...c, name: e.target.value }))}
              required
            />

            <Select
              label="Skill / Trade"
              value={draft.trade}
              options={tradeOptions}
              onChange={(v) => setDraft((c) => ({ ...c, trade: v as WorkerTrade }))}
            />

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

            <Select
              label="Work Status"
              value={draft.status}
              options={statusOptions}
              onChange={(v) => setDraft((c) => ({ ...c, status: v as WorkerStatus }))}
            />
          </div>
        </div>

        {/* Wage & Site Assignment Card */}
        <div className="rounded-xl border border-border bg-card p-6 shadow-xs">
          <div className="mb-5 border-b border-border pb-3">
            <h2 className="text-base font-semibold text-foreground">Site Allotment & Wage Rate</h2>
            <p className="text-xs text-muted-foreground">Daily wage calculation and active construction project.</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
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

            <Select
              label="Assigned Construction Project"
              value={draft.projectId}
              options={[
                { value: '', label: 'Unassigned / General Pool' },
                ...projects.map((p) => ({ value: p.id, label: `${p.name} (${p.address})` })),
              ]}
              onChange={(v) => setDraft((c) => ({ ...c, projectId: v }))}
            />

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
              hint="Required for site safety gate-pass and insurance"
            />
          </div>
        </div>

        {/* Address & Emergency Contacts Card */}
        <div className="rounded-xl border border-border bg-card p-6 shadow-xs">
          <div className="mb-5 border-b border-border pb-3">
            <h2 className="text-base font-semibold text-foreground">Emergency Contact & Hometown</h2>
            <p className="text-xs text-muted-foreground">Next of kin details and native residence for safety compliance.</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Emergency Contact Person"
              name="emergencyContact"
              placeholder="e.g. Sunita Devi (Wife), Rajesh (Brother)"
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

            <div className="sm:col-span-2">
              <TextArea
                label="Native Address / Hometown / Labor Camp"
                name="address"
                placeholder="Village, District, State or on-site labor camp block"
                value={draft.address}
                onChange={(e) => setDraft((c) => ({ ...c, address: e.target.value }))}
                rows={3}
              />
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-3 pt-2 pb-8">
          <Button variant="secondary" onClick={() => navigate('/workers')}>
            Cancel
          </Button>
          <Button onClick={save}>
            {existing ? 'Update Worker Details' : 'Register Worker'}
          </Button>
        </div>
      </div>
    </PageFrame>
  )
}
