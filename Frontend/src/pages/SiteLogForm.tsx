import { useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { PageHeader } from '@/components/ui/page-header'
import { Button } from '@/components/ui/button'
import { useData } from '@/context/DataContext'
import type { Project } from '@/types'
import { toast } from 'sonner'
import { ArrowLeft, Save } from 'lucide-react'

export function SiteLogForm() {
  const navigate = useNavigate()
  const { id } = useParams()
  const isEdit = Boolean(id && id !== 'new')
  const { projects } = useData()

  // Form Inputs
  const [projectId, setProjectId] = useState(projects[0]?.id || '')
  const [logDate, setLogDate] = useState('2026-11-28')
  const [shift, setShift] = useState('Day Shift')
  const [weather, setWeather] = useState('Sunny')
  const [supervisor, setSupervisor] = useState('Vikram Joshi')
  const [workersCount, setWorkersCount] = useState(20)
  const [workCompleted, setWorkCompleted] = useState('')
  const [issuesDelays, setIssuesDelays] = useState('')
  const [materialsUsed, setMaterialsUsed] = useState('')
  const [safetyCompliance, setSafetyCompliance] = useState('Safe / Compliant')
  const [status, setStatus] = useState('Submitted')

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
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => navigate('/site-logs')}
          className="h-9 w-9 p-0 rounded-xl"
        >
          <ArrowLeft size={16} />
        </Button>
        <PageHeader
          title={isEdit ? 'Edit Daily Site Log' : 'Create Daily Site Log (DPR)'}
          description="Record daily activities, labor strength, weather conditions, and blockers"
        />
      </div>

      <form onSubmit={handleSubmit} className="rounded-2xl border border-border bg-card p-6 shadow-xs space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Project */}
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

          {/* Date */}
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

          {/* Shift */}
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

          {/* Weather */}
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

          {/* Supervisor */}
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

          {/* Workers Count */}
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

        {/* Work Completed */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-foreground">Work Completed Today *</label>
          <textarea
            rows={3}
            value={workCompleted}
            onChange={(e) => setWorkCompleted(e.target.value)}
            required
            placeholder="Describe activities executed (e.g. Columns steel binding, shuttering on 2nd floor, plastering unit B-101)..."
            className="w-full rounded-xl border border-input bg-background p-3 text-xs shadow-xs focus:ring-1 focus:ring-primary"
          />
        </div>

        {/* Issues & Blockers */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-foreground">Issues / Delays / Blockers (Optional)</label>
          <textarea
            rows={2}
            value={issuesDelays}
            onChange={(e) => setIssuesDelays(e.target.value)}
            placeholder="Any machinery breakdown, material shortage, power cut, or labor shortage..."
            className="w-full rounded-xl border border-input bg-background p-3 text-xs shadow-xs focus:ring-1 focus:ring-primary"
          />
        </div>

        {/* Materials Used */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-foreground">Materials Consumed Today (Optional)</label>
          <input
            type="text"
            value={materialsUsed}
            onChange={(e) => setMaterialsUsed(e.target.value)}
            placeholder="e.g. 50 bags OPC Cement, 1.2 MT Steel 12mm, 4 brass sand"
            className="w-full h-10 rounded-xl border border-input bg-background px-3 text-xs shadow-xs focus:ring-1 focus:ring-primary"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Safety */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">Safety Compliance</label>
            <select
              value={safetyCompliance}
              onChange={(e) => setSafetyCompliance(e.target.value)}
              className="w-full h-10 rounded-xl border border-input bg-background px-3 text-xs shadow-xs focus:ring-1 focus:ring-primary"
            >
              <option value="Safe / Compliant">Safe / All Helmets & Harnesses Worn</option>
              <option value="Minor Near-Miss">Minor Near-Miss (Cautioned)</option>
              <option value="Incident Reported">Incident Reported</option>
            </select>
          </div>

          {/* Status */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">Log Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full h-10 rounded-xl border border-input bg-background px-3 text-xs shadow-xs focus:ring-1 focus:ring-primary"
            >
              <option value="Draft">Draft</option>
              <option value="Submitted">Submitted for Review</option>
              <option value="Approved">Approved by Project Manager</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
          <Button type="button" variant="secondary" onClick={() => navigate('/site-logs')} className="rounded-xl h-10 text-xs">
            Cancel
          </Button>
          <Button type="submit" className="rounded-xl h-10 text-xs font-semibold gap-1.5">
            <Save size={15} />
            <span>{isEdit ? 'Update Site Log' : 'Save Site Log'}</span>
          </Button>
        </div>
      </form>
    </div>
  )
}
