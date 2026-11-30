import { useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { PageFrame } from '@/components/ui/empty-state'
import { StepProgress } from '@/components/ui/input'
import { useData } from '@/context/DataContext'
import type { Project } from '@/types'
import { toast } from 'sonner'
import { ArrowLeft, ArrowRight, Check } from 'lucide-react'

export function SiteLogForm() {
  const navigate = useNavigate()
  const { id } = useParams()
  const isEdit = Boolean(id && id !== 'new')
  const { projects } = useData()

  const [step, setStep] = useState<1 | 2>(1)
  const [projectId, setProjectId] = useState(projects[0]?.id || '')
  const [logDate, setLogDate] = useState('2026-11-28')
  const [shift, setShift] = useState('Day Shift')
  const [weather, setWeather] = useState('Sunny')
  const [supervisor, setSupervisor] = useState('')
  const [workersCount, setWorkersCount] = useState(1)
  const [workCompleted, setWorkCompleted] = useState('')
  const [issuesDelays, setIssuesDelays] = useState('')
  const [materialsUsed, setMaterialsUsed] = useState('')
  const [safetyCompliance, setSafetyCompliance] = useState('Safe / Compliant')
  const [status, setStatus] = useState('Submitted')

  const handleNext = () => {
    if (!supervisor.trim()) {
      toast.error('Please enter site supervisor name.')
      return
    }
    setStep(2)
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!workCompleted.trim()) {
      toast.error('Please describe work completed today.')
      return
    }

    toast.success(isEdit ? 'Site log updated successfully.' : 'Daily site log created successfully.')
    navigate('/site-logs')
  }

  return (
    <PageFrame>
      <div className="mx-auto max-w-xl space-y-5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => (step === 2 ? setStep(1) : navigate('/site-logs'))}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-foreground transition hover:bg-muted active:scale-95 cursor-pointer"
            aria-label="Back"
          >
            <ArrowLeft size={16} />
          </button>
          <h1 className="text-base sm:text-lg font-semibold tracking-tight text-foreground">
            {isEdit ? 'Edit Daily Site Log' : 'New Daily Site Log'}
          </h1>
        </div>

        <StepProgress
          currentStep={step}
          totalSteps={2}
          stepTitle={step === 1 ? 'Site, shift & crew' : 'Work, materials & safety'}
        />

        <form onSubmit={handleSubmit} className="space-y-4">
          {step === 1 && (
            <div className="rounded-xl border border-border bg-card p-5 shadow-xs space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">Project *</label>
                  <select
                    value={projectId}
                    onChange={(e) => setProjectId(e.target.value)}
                    required
                    className="w-full h-10 rounded-xl border border-input bg-background px-3 text-xs shadow-xs focus:ring-1 focus:ring-primary"
                  >
                    {projects.map((p: Project) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">Log Date *</label>
                  <input
                    type="date"
                    value={logDate}
                    onChange={(e) => setLogDate(e.target.value)}
                    required
                    className="w-full h-10 rounded-xl border border-input bg-background px-3 text-xs shadow-xs focus:ring-1 focus:ring-primary"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">Shift *</label>
                  <select
                    value={shift}
                    onChange={(e) => setShift(e.target.value)}
                    className="w-full h-10 rounded-xl border border-input bg-background px-3 text-xs shadow-xs focus:ring-1 focus:ring-primary"
                  >
                    <option value="Day Shift">Day Shift (08:00 - 17:00)</option>
                    <option value="Night Shift">Night Shift (20:00 - 05:00)</option>
                    <option value="Overtime">Extended Overtime</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">Weather Condition *</label>
                  <select
                    value={weather}
                    onChange={(e) => setWeather(e.target.value)}
                    className="w-full h-10 rounded-xl border border-input bg-background px-3 text-xs shadow-xs focus:ring-1 focus:ring-primary"
                  >
                    <option value="Sunny">Sunny / Clear</option>
                    <option value="Cloudy">Cloudy</option>
                    <option value="Rainy">Rainy / Wet Site</option>
                    <option value="Storm">High Winds / Storm</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">Site Supervisor *</label>
                  <input
                    type="text"
                    value={supervisor}
                    onChange={(e) => setSupervisor(e.target.value)}
                    required
                    placeholder="e.g. Vikram Joshi"
                    className="w-full h-10 rounded-xl border border-input bg-background px-3 text-xs shadow-xs focus:ring-1 focus:ring-primary"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">Workers on Site *</label>
                  <input
                    type="number"
                    min={1}
                    value={workersCount}
                    onChange={(e) => setWorkersCount(Number(e.target.value))}
                    required
                    className="w-full h-10 rounded-xl border border-input bg-background px-3 text-xs shadow-xs focus:ring-1 focus:ring-primary"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="rounded-xl border border-border bg-card p-5 shadow-xs space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">Work Completed Today *</label>
                <textarea
                  rows={3}
                  value={workCompleted}
                  onChange={(e) => setWorkCompleted(e.target.value)}
                  required
                  placeholder="Describe activities executed..."
                  className="w-full rounded-xl border border-input bg-background p-3 text-xs shadow-xs focus:ring-1 focus:ring-primary"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">Issues / Delays / Blockers</label>
                <textarea
                  rows={2}
                  value={issuesDelays}
                  onChange={(e) => setIssuesDelays(e.target.value)}
                  placeholder="Any material shortage, power cut, or labor shortage..."
                  className="w-full rounded-xl border border-input bg-background p-3 text-xs shadow-xs focus:ring-1 focus:ring-primary"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">Materials Consumed Today</label>
                <input
                  type="text"
                  value={materialsUsed}
                  onChange={(e) => setMaterialsUsed(e.target.value)}
                  placeholder="e.g. 50 bags OPC Cement, 1.2 MT Steel"
                  className="w-full h-10 rounded-xl border border-input bg-background px-3 text-xs shadow-xs focus:ring-1 focus:ring-primary"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">Safety Compliance</label>
                  <select
                    value={safetyCompliance}
                    onChange={(e) => setSafetyCompliance(e.target.value)}
                    className="w-full h-10 rounded-xl border border-input bg-background px-3 text-xs shadow-xs focus:ring-1 focus:ring-primary"
                  >
                    <option value="Safe / Compliant">Safe / Compliant</option>
                    <option value="Minor Near-Miss">Minor Near-Miss</option>
                    <option value="Incident Reported">Incident Reported</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">Log Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full h-10 rounded-xl border border-input bg-background px-3 text-xs shadow-xs focus:ring-1 focus:ring-primary"
                  >
                    <option value="Draft">Draft</option>
                    <option value="Submitted">Submitted for Review</option>
                    <option value="Approved">Approved</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          <div className="sticky bottom-0 z-20 -mx-4 -mb-4 mt-6 flex items-center gap-3 border-t border-border bg-card/95 px-4 py-3 backdrop-blur-md">
            {step === 1 ? (
              <>
                <button
                  type="button"
                  onClick={() => navigate('/site-logs')}
                  className="flex-1 h-11 rounded-xl border border-border bg-card font-medium text-xs sm:text-sm text-foreground transition hover:bg-muted active:scale-95 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleNext}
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
                  type="submit"
                  className="flex-2 h-11 flex items-center justify-center gap-2 rounded-xl bg-primary px-5 font-medium text-xs sm:text-sm text-primary-foreground shadow-xs transition hover:opacity-90 active:scale-95 cursor-pointer"
                >
                  <span>{isEdit ? 'Update Site Log' : 'Save Site Log'}</span>
                  <Check size={16} />
                </button>
              </>
            )}
          </div>
        </form>
      </div>
    </PageFrame>
  )
}
