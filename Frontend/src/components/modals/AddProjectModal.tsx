import { useState, useEffect, type FormEvent } from 'react'
import {
  Building,
  Home,
  Sparkles,
  Loader2,
  AlertCircle
} from 'lucide-react'
import { tenantApi, type ProjectPayload, type CustomerPayload } from '@/services/tenantApi'
import { useAuth } from '@/context/AuthContext'
import { toast } from 'sonner'
import { BottomSheet } from '@/components/ui/bottom-sheet'
import { Input, MoneyField, DateField, Textarea } from '@/components/ui/input'
import { Select } from '@/components/ui/select'

interface Props {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}

export function AddProjectModal({ isOpen, onClose, onSuccess }: Props) {
  const { tenantSlug, tenantToken } = useAuth()

  const [projectType, setProjectType] = useState<'Internal Project' | 'Client Project'>('Client Project')
  const [name, setName] = useState('')
  const [about, setAbout] = useState('')
  const [customerId, setCustomerId] = useState('')
  const [status, setStatus] = useState('Planning')
  const [budget, setBudget] = useState('')
  const [pricePerSqFt, setPricePerSqFt] = useState('')
  const [startDate, setStartDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [endDate, setEndDate] = useState('')
  const [address, setAddress] = useState('')
  const [amenities, setAmenities] = useState('')

  const [customers, setCustomers] = useState<CustomerPayload[]>([])

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (isOpen && tenantSlug && tenantToken) {
      loadCustomers()
    }
  }, [isOpen, tenantSlug, tenantToken])

  async function loadCustomers() {
    try {
      const list = await tenantApi.listCustomers(tenantSlug ?? undefined, tenantToken ?? undefined)
      setCustomers(list)
    } catch {
      // ignore
    }
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!name.trim()) return setError('Project name is required')
    if (!about.trim()) return setError('Description is required')
    if (!budget.trim()) return setError('Budget is required')
    if (!startDate.trim()) return setError('Start date is required')
    if (!address.trim()) return setError('Address is required')

    setLoading(true)
    try {
      const payload: ProjectPayload = {
        projectType,
        name: name.trim(),
        about: about.trim(),
        customerId: projectType === 'Client Project' && customerId ? customerId : undefined,
        status,
        budget: parseFloat(budget.replace(/,/g, '')) || 0,
        pricePerSqFt: pricePerSqFt ? parseFloat(pricePerSqFt.replace(/,/g, '')) : undefined,
        startDate,
        endDate: endDate || undefined,
        address: address.trim(),
        amenities: amenities.trim() || undefined
      }

      await tenantApi.createProject(tenantSlug ?? undefined, tenantToken ?? undefined, payload)
      toast.success(`Project "${name}" launched successfully!`)
      onSuccess()
      onClose()
    } catch (err: any) {
      setError(err.message || 'Failed to add project')
      toast.error('Failed to add project')
    } finally {
      setLoading(false)
    }
  }

  const statusOptions = [
    { value: 'Planning', label: 'Planning' },
    { value: 'In Progress', label: 'In Progress' },
    { value: 'On Hold', label: 'On Hold' },
    { value: 'Completed', label: 'Completed' },
  ]

  const customerOptions = customers.map((c) => ({
    value: c.id || c.name,
    label: c.name,
    description: c.phone
  }))

  return (
    <BottomSheet
      open={isOpen}
      onClose={onClose}
      title="Add project"
      description="Create a new construction project and budget plan"
      maxWidth="sm:max-w-xl"
      footer={
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="flex-1 min-h-11 sm:min-h-12 rounded-xl sm:rounded-2xl border border-border bg-card px-4 font-bold text-xs sm:text-sm text-foreground transition hover:bg-muted active:scale-95 disabled:opacity-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading}
            className="flex-2 min-h-11 sm:min-h-12 items-center justify-center gap-2 rounded-xl sm:rounded-2xl bg-primary px-5 font-bold text-xs sm:text-sm text-primary-foreground shadow-sm transition hover:opacity-90 active:scale-95 disabled:opacity-50 cursor-pointer flex"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <span>Create project</span>
            )}
          </button>
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-xs sm:text-sm">
        {error && (
          <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-2xl flex items-start gap-2.5 text-red-500 dark:text-red-400">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span className="font-medium text-xs">{error}</span>
          </div>
        )}

        {/* Project Type Segmented Selector */}
        <div>
          <label className="block text-xs font-semibold text-foreground mb-1.5">Project type *</label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setProjectType('Client Project')}
              className={`min-h-11 py-2.5 px-4 rounded-xl sm:rounded-2xl border flex items-center justify-center gap-2 font-bold text-xs sm:text-sm transition-all cursor-pointer ${
                projectType === 'Client Project'
                  ? 'border-primary bg-primary/10 text-primary shadow-xs'
                  : 'border-border bg-card text-muted-foreground hover:bg-muted/40'
              }`}
            >
              <Home size={18} />
              <span>Client Project</span>
            </button>

            <button
              type="button"
              onClick={() => setProjectType('Internal Project')}
              className={`min-h-11 py-2.5 px-4 rounded-xl sm:rounded-2xl border flex items-center justify-center gap-2 font-bold text-xs sm:text-sm transition-all cursor-pointer ${
                projectType === 'Internal Project'
                  ? 'border-primary bg-primary/10 text-primary shadow-xs'
                  : 'border-border bg-card text-muted-foreground hover:bg-muted/40'
              }`}
            >
              <Building size={18} />
              <span>Internal Project</span>
            </button>
          </div>
        </div>

        {/* Project Name */}
        <Input
          label="Project name"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Skyline Residency"
          leftIcon={<Building size={18} />}
        />

        {/* Description / About */}
        <Textarea
          label="Description"
          required
          value={about}
          onChange={(e) => setAbout(e.target.value)}
          placeholder="Brief overview of project scope, towers, or residential units"
          rows={2}
        />

        {/* Client Selection (if Client Project) */}
        {projectType === 'Client Project' && (
          <Select
            label="Client"
            options={customerOptions}
            value={customerId}
            onChange={setCustomerId}
            placeholder="Select a registered customer..."
          />
        )}

        {/* Status */}
        <Select
          label="Initial status"
          required
          options={statusOptions}
          value={status}
          onChange={setStatus}
        />

        {/* Budget & Rate Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <MoneyField
            label="Total budget"
            required
            value={budget}
            onChange={setBudget}
            placeholder="5,00,00,000"
          />

          <MoneyField
            label="Rate per sq. ft."
            optional
            value={pricePerSqFt}
            onChange={setPricePerSqFt}
            placeholder="4,500"
          />
        </div>

        {/* Dates Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <DateField
            label="Start date"
            required
            value={startDate}
            onChange={setStartDate}
          />

          <DateField
            label="Target completion date"
            optional
            value={endDate}
            onChange={setEndDate}
          />
        </div>

        {/* Address */}
        <Textarea
          label="Site location address"
          required
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Plot number, survey number, locality, city"
          rows={2}
        />

        {/* Amenities */}
        <Input
          label="Key amenities"
          optional
          value={amenities}
          onChange={(e) => setAmenities(e.target.value)}
          placeholder="Clubhouse, Solar Power, 24/7 Security"
          leftIcon={<Sparkles size={18} />}
        />
      </form>
    </BottomSheet>
  )
}
