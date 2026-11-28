import { useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { PageHeader } from '@/components/ui/page-header'
import { Button } from '@/components/ui/button'
import { useData } from '@/context/DataContext'
import type { Project } from '@/types'
import { toast } from 'sonner'
import { ArrowLeft, Save } from 'lucide-react'

export function MachineryForm() {
  const navigate = useNavigate()
  const { id } = useParams()
  const isEdit = Boolean(id && id !== 'new')
  const { projects } = useData()

  // Form Inputs
  const [name, setName] = useState('')
  const [category, setCategory] = useState('Earthmoving')
  const [model, setModel] = useState('')
  const [regNo, setRegNo] = useState('')
  const [projectId, setProjectId] = useState(projects[0]?.id || '')
  const [operator, setOperator] = useState('')
  const [fuelType, setFuelType] = useState('Diesel')
  const [dailyRate, setDailyRate] = useState<number>(5000)
  const [status, setStatus] = useState('Active On-Site')
  const [nextServiceDate, setNextServiceDate] = useState('2026-12-31')
  const [notes, setNotes] = useState('')

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !regNo.trim()) {
      toast.error('Please enter equipment name and registration number.')
      return
    }

    toast.success(isEdit ? 'Machinery details updated.' : 'Equipment registered in fleet.')
    navigate('/machinery')
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => navigate('/machinery')}
          className="h-9 w-9 p-0 rounded-xl"
        >
          <ArrowLeft size={16} />
        </Button>
        <PageHeader
          title={isEdit ? 'Edit Machinery / Equipment' : 'Add Machinery / Fleet Asset'}
          description="Configure equipment specifications, deployment location, and daily rates"
        />
      </div>

      <form onSubmit={handleSubmit} className="rounded-2xl border border-border bg-card p-6 shadow-xs space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Equipment Name */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">Equipment / Vehicle Name *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              placeholder="e.g. JCB 3DX Backhoe Loader"
              className="w-full h-10 rounded-xl border border-input bg-background px-3 text-xs shadow-xs focus:ring-1 focus:ring-primary"
            />
          </div>

          {/* Category */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">Category *</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full h-10 rounded-xl border border-input bg-background px-3 text-xs shadow-xs focus:ring-1 focus:ring-primary"
            >
              <option value="Earthmoving">Earthmoving & Excavation</option>
              <option value="Concrete Equipment">Concrete & Mixing Equipment</option>
              <option value="Lifting & Cranes">Tower Cranes & Hoists</option>
              <option value="Hauling & Trucks">Tipper Trucks & Dumpers</option>
              <option value="Power & Generator">Diesel Generators (DG)</option>
              <option value="Compaction & Rollers">Road Rollers & Compactors</option>
            </select>
          </div>

          {/* Model / Make */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">Model & Brand</label>
            <input
              type="text"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              placeholder="e.g. Caterpillar 320D"
              className="w-full h-10 rounded-xl border border-input bg-background px-3 text-xs shadow-xs focus:ring-1 focus:ring-primary"
            />
          </div>

          {/* Registration Number */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">Registration / Asset Code *</label>
            <input
              type="text"
              value={regNo}
              onChange={(e) => setRegNo(e.target.value)}
              required
              placeholder="e.g. KA-05-MH-8812"
              className="w-full h-10 rounded-xl border border-input bg-background px-3 text-xs shadow-xs focus:ring-1 focus:ring-primary"
            />
          </div>

          {/* Assigned Project */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">Deployed Project *</label>
            <select
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              className="w-full h-10 rounded-xl border border-input bg-background px-3 text-xs shadow-xs focus:ring-1 focus:ring-primary"
            >
              {projects.map((p: Project) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          {/* Operator Name */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">Dedicated Operator / Driver</label>
            <input
              type="text"
              value={operator}
              onChange={(e) => setOperator(e.target.value)}
              placeholder="e.g. Ramesh Gowda"
              className="w-full h-10 rounded-xl border border-input bg-background px-3 text-xs shadow-xs focus:ring-1 focus:ring-primary"
            />
          </div>

          {/* Fuel Type */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">Fuel Type</label>
            <select
              value={fuelType}
              onChange={(e) => setFuelType(e.target.value)}
              className="w-full h-10 rounded-xl border border-input bg-background px-3 text-xs shadow-xs focus:ring-1 focus:ring-primary"
            >
              <option value="Diesel">Diesel</option>
              <option value="Electric">Electric / Battery</option>
              <option value="Petrol">Petrol</option>
              <option value="Hydraulic">Hydraulic Powered</option>
            </select>
          </div>

          {/* Daily Rate */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">Daily Rental / Cost Rate (₹)</label>
            <input
              type="number"
              value={dailyRate}
              onChange={(e) => setDailyRate(Number(e.target.value))}
              placeholder="e.g. 8500"
              className="w-full h-10 rounded-xl border border-input bg-background px-3 text-xs shadow-xs focus:ring-1 focus:ring-primary"
            />
          </div>

          {/* Status */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">Machine Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full h-10 rounded-xl border border-input bg-background px-3 text-xs shadow-xs focus:ring-1 focus:ring-primary"
            >
              <option value="Active On-Site">Active On-Site</option>
              <option value="Available">Available (Yard / Idle)</option>
              <option value="Under Maintenance">Under Maintenance / Repairs</option>
              <option value="Decommissioned">Decommissioned</option>
            </select>
          </div>

          {/* Next Service Date */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">Next Service Due Date</label>
            <input
              type="date"
              value={nextServiceDate}
              onChange={(e) => setNextServiceDate(e.target.value)}
              className="w-full h-10 rounded-xl border border-input bg-background px-3 text-xs shadow-xs focus:ring-1 focus:ring-primary"
            />
          </div>
        </div>

        {/* Notes */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-foreground">Insurance / Fitness / Remarks</label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Insurance valid until Oct 2027, recently serviced oil filters..."
            className="w-full rounded-xl border border-input bg-background p-3 text-xs shadow-xs focus:ring-1 focus:ring-primary"
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
          <Button type="button" variant="secondary" onClick={() => navigate('/machinery')} className="rounded-xl h-10 text-xs">
            Cancel
          </Button>
          <Button type="submit" className="rounded-xl h-10 text-xs font-semibold gap-1.5">
            <Save size={15} />
            <span>{isEdit ? 'Update Machinery' : 'Save Machinery'}</span>
          </Button>
        </div>
      </form>
    </div>
  )
}
