import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageHeader } from '@/components/ui/page-header'
import { Button } from '@/components/ui/button'
import { Calendar, Plus, User, CloudSun } from 'lucide-react'

export interface SiteLog {
  id: string
  logCode: string
  date: string
  projectName: string
  supervisor: string
  weather: 'Sunny' | 'Cloudy' | 'Rainy' | 'Storm'
  workersCount: number
  workSummary: string
  issues: string
  status: 'Draft' | 'Submitted' | 'Approved'
}

export const initialSiteLogs: SiteLog[] = [
  {
    id: 'log-001',
    logCode: 'DPR-0104',
    date: '2026-11-28',
    projectName: 'Skyline Residency',
    supervisor: 'Vikram Joshi',
    weather: 'Sunny',
    workersCount: 24,
    workSummary: '4th floor slab shuttering completed. Steel binding for columns underway.',
    issues: 'None. Ready for concrete pour tomorrow.',
    status: 'Submitted',
  },
  {
    id: 'log-002',
    logCode: 'DPR-0103',
    date: '2026-11-27',
    projectName: 'Green Meadows Villa',
    supervisor: 'Rajesh Mehra',
    weather: 'Cloudy',
    workersCount: 16,
    workSummary: 'Brick masonry on ground floor unit 4 & 5. Electrical conduit laying initiated.',
    issues: 'Cement delivery delayed by 2 hours in the morning.',
    status: 'Approved',
  },
]

export function SiteLogs() {
  const navigate = useNavigate()
  const [logs] = useState<SiteLog[]>(initialSiteLogs)
  const [search, setSearch] = useState('')

  const filtered = logs.filter(
    (l) =>
      l.projectName.toLowerCase().includes(search.toLowerCase()) ||
      l.logCode.toLowerCase().includes(search.toLowerCase()) ||
      l.supervisor.toLowerCase().includes(search.toLowerCase()),
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Daily Site Logs"
        description="Track daily site progress reports, labor strength, executed work, and site blockers"
      >
        <Button onClick={() => navigate('/site-logs/new')} className="gap-1.5 text-xs h-9 rounded-xl">
          <Plus size={16} />
          <span>New Site Log</span>
        </Button>
      </PageHeader>

      {/* Filter bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
        <input
          type="text"
          placeholder="Search by project, DPR code, or supervisor..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full sm:w-80 h-10 rounded-xl border border-input bg-background px-3 text-xs shadow-xs focus:outline-none focus:ring-1 focus:ring-primary"
        />
        <div className="text-xs text-muted-foreground self-start sm:self-auto">
          Total Logs: <span className="font-semibold text-foreground">{filtered.length}</span>
        </div>
      </div>

      {/* List / Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((log) => (
          <div
            key={log.id}
            onClick={() => navigate(`/site-logs/${log.id}`)}
            className="rounded-2xl border border-border bg-card p-5 shadow-xs hover:border-primary/50 transition cursor-pointer space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-semibold text-primary bg-primary/10 px-2 py-0.5 rounded-md">
                  {log.logCode}
                </span>
                <span className="text-xs font-semibold text-foreground">{log.projectName}</span>
              </div>
              <span
                className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
                  log.status === 'Approved'
                    ? 'bg-emerald-500/10 text-emerald-600'
                    : 'bg-amber-500/10 text-amber-600'
                }`}
              >
                {log.status}
              </span>
            </div>

            <div className="text-xs text-muted-foreground line-clamp-2">
              <span className="font-medium text-foreground">Executed: </span>
              {log.workSummary}
            </div>

            {log.issues && (
              <div className="text-xs text-amber-700 dark:text-amber-400 bg-amber-500/5 p-2 rounded-xl border border-amber-500/10">
                <span className="font-semibold">Blocker / Issue: </span>
                {log.issues}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between pt-2 border-t border-border/80 text-[11px] text-muted-foreground gap-2">
              <div className="flex items-center gap-1.5">
                <Calendar size={13} className="text-primary" />
                <span>{log.date}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <User size={13} className="text-primary" />
                <span>{log.supervisor}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CloudSun size={13} className="text-primary" />
                <span>{log.weather} · {log.workersCount} Workers</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
