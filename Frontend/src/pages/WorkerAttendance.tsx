import { useState } from 'react'
import { PageHeader } from '@/components/ui/page-header'
import { Button } from '@/components/ui/button'
import { useData } from '@/context/DataContext'
import type { Project, Worker } from '@/types'
import { toast } from 'sonner'
import { Check, CheckCircle2, Clock, Filter, Save, Users } from 'lucide-react'

interface AttendanceRecord {
  workerId: string
  name: string
  trade: string
  dailyWage: number
  status: 'Present' | 'Absent' | 'Half-Day'
  overtimeHours: number
}

export function WorkerAttendance() {
  const { projects, workers } = useData()

  const [date, setDate] = useState('2026-11-28')
  const [projectId, setProjectId] = useState(projects[0]?.id || '')
  const [shift, setShift] = useState('Day Shift')

  const [records, setRecords] = useState<AttendanceRecord[]>(() =>
    workers.map((w: Worker) => ({
      workerId: w.id,
      name: w.name,
      trade: w.trade,
      dailyWage: w.dailyWage || 650,
      status: 'Present',
      overtimeHours: 0,
    })),
  )

  const handleStatusChange = (workerId: string, status: 'Present' | 'Absent' | 'Half-Day') => {
    setRecords((prev) =>
      prev.map((r) => (r.workerId === workerId ? { ...r, status } : r)),
    )
  }

  const handleOvertimeChange = (workerId: string, hours: number) => {
    setRecords((prev) =>
      prev.map((r) => (r.workerId === workerId ? { ...r, overtimeHours: Math.max(0, hours) } : r)),
    )
  }

  const handleMarkAll = (status: 'Present' | 'Absent') => {
    setRecords((prev) => prev.map((r) => ({ ...r, status })))
    toast.info(`Marked all workers as ${status}.`)
  }

  const handleSave = () => {
    const presentCount = records.filter((r) => r.status === 'Present').length
    toast.success(`Attendance saved for ${date}: ${presentCount} workers present.`)
  }

  const presentCount = records.filter((r) => r.status === 'Present').length
  const absentCount = records.filter((r) => r.status === 'Absent').length
  const halfDayCount = records.filter((r) => r.status === 'Half-Day').length
  const totalOvertime = records.reduce((sum, r) => sum + r.overtimeHours, 0)

  return (
    <div className="space-y-6">
      <PageHeader
        title="Worker Attendance"
        description="Daily labor muster, site check-in, shift tracking, and overtime calculation"
      />

      {/* Filter / Inputs */}
      <div className="rounded-2xl border border-border bg-card p-5 shadow-xs space-y-4">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          <Filter size={14} className="text-primary" />
          <span>Attendance Session Inputs</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">Date *</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full h-10 rounded-xl border border-input bg-background px-3 text-xs shadow-xs focus:ring-1 focus:ring-primary"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">Project Site *</label>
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

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">Shift *</label>
            <select
              value={shift}
              onChange={(e) => setShift(e.target.value)}
              className="w-full h-10 rounded-xl border border-input bg-background px-3 text-xs shadow-xs focus:ring-1 focus:ring-primary"
            >
              <option value="Day Shift">Day Shift (08:00 - 17:00)</option>
              <option value="Night Shift">Night Shift (20:00 - 05:00)</option>
              <option value="Sunday Overtime">Sunday Extra Shift</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-border">
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => handleMarkAll('Present')}
              className="gap-1.5 text-xs h-9 rounded-xl"
            >
              <CheckCircle2 size={14} className="text-emerald-600" />
              <span>Mark All Present</span>
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => handleMarkAll('Absent')}
              className="gap-1.5 text-xs h-9 rounded-xl text-muted-foreground"
            >
              <span>Mark All Absent</span>
            </Button>
          </div>

          <Button onClick={handleSave} className="gap-1.5 text-xs h-9 rounded-xl font-semibold">
            <Save size={15} />
            <span>Save Attendance</span>
          </Button>
        </div>
      </div>

      {/* Summary KPI Badges */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-xl border border-border bg-card p-3 shadow-xs">
          <span className="text-xs text-muted-foreground flex items-center gap-1.5">
            <Users size={13} className="text-primary" /> Total Workforce
          </span>
          <p className="text-lg font-bold text-foreground mt-1">{records.length}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-3 shadow-xs">
          <span className="text-xs text-emerald-600 flex items-center gap-1.5">
            <Check size={13} /> Present / Half-Day
          </span>
          <p className="text-lg font-bold text-emerald-600 mt-1">
            {presentCount} <span className="text-xs text-amber-500 font-normal">({halfDayCount} half)</span>
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card p-3 shadow-xs">
          <span className="text-xs text-destructive">Absent</span>
          <p className="text-lg font-bold text-destructive mt-1">{absentCount}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-3 shadow-xs">
          <span className="text-xs text-amber-600 flex items-center gap-1.5">
            <Clock size={13} /> Total Overtime
          </span>
          <p className="text-lg font-bold text-foreground mt-1">{totalOvertime} hrs</p>
        </div>
      </div>

      {/* Attendance Table */}
      <div className="rounded-2xl border border-border bg-card p-5 shadow-xs space-y-4">
        <div className="text-xs font-semibold text-foreground">Worker Roll Call & Wages</div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="border-b border-border text-muted-foreground">
              <tr>
                <th className="py-2.5 px-3">Worker Name</th>
                <th className="py-2.5 px-3">Trade</th>
                <th className="py-2.5 px-3">Daily Wage</th>
                <th className="py-2.5 px-3">Attendance Status</th>
                <th className="py-2.5 px-3 text-center">Overtime (Hours)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {records.map((r) => (
                <tr key={r.workerId} className="hover:bg-muted/40">
                  <td className="py-2.5 px-3 font-semibold text-foreground">{r.name}</td>
                  <td className="py-2.5 px-3 text-muted-foreground">{r.trade}</td>
                  <td className="py-2.5 px-3 font-medium">₹{r.dailyWage}</td>
                  <td className="py-2.5 px-3">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleStatusChange(r.workerId, 'Present')}
                        className={`px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer transition ${
                          r.status === 'Present'
                            ? 'bg-emerald-500 text-white shadow-xs'
                            : 'bg-muted text-muted-foreground hover:bg-muted/80'
                        }`}
                      >
                        Present
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStatusChange(r.workerId, 'Half-Day')}
                        className={`px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer transition ${
                          r.status === 'Half-Day'
                            ? 'bg-amber-500 text-white shadow-xs'
                            : 'bg-muted text-muted-foreground hover:bg-muted/80'
                        }`}
                      >
                        Half-Day
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStatusChange(r.workerId, 'Absent')}
                        className={`px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer transition ${
                          r.status === 'Absent'
                            ? 'bg-destructive text-white shadow-xs'
                            : 'bg-muted text-muted-foreground hover:bg-muted/80'
                        }`}
                      >
                        Absent
                      </button>
                    </div>
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <input
                      type="number"
                      min={0}
                      max={12}
                      value={r.overtimeHours}
                      onChange={(e) => handleOvertimeChange(r.workerId, Number(e.target.value))}
                      className="w-16 h-8 rounded-lg border border-input bg-background px-2 text-center text-xs shadow-xs focus:ring-1 focus:ring-primary inline-block"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
