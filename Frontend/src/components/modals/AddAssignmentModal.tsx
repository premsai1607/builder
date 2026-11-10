import { useState, useEffect, type FormEvent } from 'react'
import { Loader2, AlertCircle } from 'lucide-react'
import { tenantApi, type EmployeePayload, type ProjectPayload, type AssignmentPayload } from '@/services/tenantApi'
import { useAuth } from '@/context/AuthContext'
import { toast } from 'sonner'
import { BottomSheet } from '@/components/ui/bottom-sheet'
import { DateField } from '@/components/ui/input'
import { Select } from '@/components/ui/select'

interface Props {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}

export function AddAssignmentModal({ isOpen, onClose, onSuccess }: Props) {
  const { tenantSlug, tenantToken } = useAuth()

  const [employees, setEmployees] = useState<EmployeePayload[]>([])
  const [projects, setProjects] = useState<ProjectPayload[]>([])
  const [loadingData, setLoadingData] = useState(false)

  const [employeeId, setEmployeeId] = useState('')
  const [projectId, setProjectId] = useState('')
  const [effectiveDate, setEffectiveDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [status, setStatus] = useState('Active')

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (isOpen && tenantSlug && tenantToken) {
      loadOptions()
    }
  }, [isOpen, tenantSlug, tenantToken])

  async function loadOptions() {
    setLoadingData(true)
    try {
      const [empList, projList] = await Promise.all([
        tenantApi.listEmployees(tenantSlug ?? undefined, tenantToken ?? undefined),
        tenantApi.listProjects(tenantSlug ?? undefined, tenantToken ?? undefined)
      ])
      setEmployees(empList)
      setProjects(projList)
      if (empList.length > 0 && !employeeId) {
        setEmployeeId(empList[0].id || empList[0].employeeId || '')
      }
      if (projList.length > 0 && !projectId) {
        setProjectId(projList[0].id || '')
      }
    } catch {
      // ignore
    } finally {
      setLoadingData(false)
    }
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!employeeId) return setError('Please select an employee')
    if (!projectId) return setError('Please select a project')
    if (!effectiveDate) return setError('Effective date is required')

    setLoading(true)
    try {
      const payload: AssignmentPayload = {
        employeeId,
        projectId,
        effectiveDate,
        status
      }

      await tenantApi.createAssignment(tenantSlug ?? undefined, tenantToken ?? undefined, payload)
      toast.success('Project engineer assigned successfully!')
      onSuccess()
      onClose()
    } catch (err: any) {
      setError(err.message || 'Failed to assign project')
      toast.error('Failed to assign project')
    } finally {
      setLoading(false)
    }
  }

  const employeeOptions = employees.map((emp) => ({
    value: emp.id || emp.employeeId || '',
    label: emp.name,
    description: `${emp.employeeId} · ${emp.designation || 'Staff'}`
  }))

  const projectOptions = projects.map((p) => ({
    value: p.id || '',
    label: p.name,
    description: p.status
  }))

  return (
    <BottomSheet
      open={isOpen}
      onClose={onClose}
      title="Assign staff to project"
      description="Deploy an engineer, supervisor, or manager to a site"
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
            disabled={loading || loadingData}
            className="flex-2 min-h-11 sm:min-h-12 items-center justify-center gap-2 rounded-xl sm:rounded-2xl bg-primary px-5 font-bold text-xs sm:text-sm text-primary-foreground shadow-sm transition hover:opacity-90 active:scale-95 disabled:opacity-50 cursor-pointer flex"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <span>Deploy to project</span>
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

        <Select
          label="Select staff member"
          required
          options={employeeOptions}
          value={employeeId}
          onChange={setEmployeeId}
          placeholder="Choose employee..."
        />

        <Select
          label="Assign to project site"
          required
          options={projectOptions}
          value={projectId}
          onChange={setProjectId}
          placeholder="Choose project..."
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <DateField
            label="Effective deployment date"
            required
            value={effectiveDate}
            onChange={setEffectiveDate}
          />

          <Select
            label="Assignment status"
            options={[
              { value: 'Active', label: 'Active on site' },
              { value: 'Completed', label: 'Completed' },
              { value: 'Transferred', label: 'Transferred' },
            ]}
            value={status}
            onChange={setStatus}
          />
        </div>
      </form>
    </BottomSheet>
  )
}
