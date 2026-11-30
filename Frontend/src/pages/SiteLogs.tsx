import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AndroidFilterBar } from '@/components/ui/android-filter-bar'
import { EmptyState, PageFrame } from '@/components/ui/empty-state'
import { Fab, PageHeader } from '@/components/ui/page-header'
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

export const initialSiteLogs: SiteLog[] = []

export function SiteLogs() {
  const navigate = useNavigate()
  const [logs] = useState<SiteLog[]>(initialSiteLogs)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const filtered = logs.filter((l) => {
    const matchesSearch =
      l.projectName.toLowerCase().includes(search.toLowerCase()) ||
      l.logCode.toLowerCase().includes(search.toLowerCase()) ||
      l.supervisor.toLowerCase().includes(search.toLowerCase())
    const matchesStatus = statusFilter === 'all' || l.status === statusFilter
    return matchesSearch && matchesStatus
  })

  return (
    <PageFrame>
      <PageHeader title="Daily Site Logs">
        <Button onClick={() => navigate('/site-logs/new')} className="gap-1.5">
          <Plus size={16} />
          <span>New Site Log</span>
        </Button>
      </PageHeader>

      <AndroidFilterBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search project, DPR code, or supervisor"
        filters={[
          {
            key: 'status',
            value: statusFilter,
            onChange: setStatusFilter,
            options: [
              { value: 'all', label: 'All statuses' },
              { value: 'Draft', label: 'Draft' },
              { value: 'Submitted', label: 'Submitted' },
              { value: 'Approved', label: 'Approved' },
            ],
          },
        ]}
      />

      {filtered.length === 0 ? (
        <EmptyState
          title="No site logs to show"
          description={search || statusFilter !== 'all' ? 'Clear filters to view all logs.' : 'Record a daily progress report for your site.'}
          actionLabel={search || statusFilter !== 'all' ? 'Clear filters' : 'New Site Log'}
          onAction={() => {
            if (search || statusFilter !== 'all') {
              setSearch('')
              setStatusFilter('all')
              return
            }
            navigate('/site-logs/new')
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((log) => (
            <div
              key={log.id}
              onClick={() => navigate(`/site-logs/${log.id}`)}
              className="rounded-2xl border border-border/80 bg-card p-4 sm:p-5 shadow-xs hover:border-primary/40 transition cursor-pointer space-y-3"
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
      )}

      <Fab label="New Site Log" onClick={() => navigate('/site-logs/new')} />
    </PageFrame>
  )
}
