import { cn } from '@/lib/utils'

const tones: Record<string, string> = {
  Active: 'bg-success-soft text-success',
  Completed: 'bg-success-soft text-success',
  Pending: 'bg-warning-soft text-warning',
  'In Progress': 'bg-info-soft text-info',
  Cancelled: 'bg-danger-soft text-danger',
  Overdue: 'bg-danger-soft text-danger',
  Inactive: 'bg-muted text-muted-foreground',
  Low: 'bg-warning-soft text-warning',
  Lead: 'bg-primary-soft text-primary-dark',
  Prospect: 'bg-info-soft text-info',
  Scheduled: 'bg-primary-soft text-primary-dark',
  'Token Paid': 'bg-warning-soft text-warning',
  Confirmed: 'bg-success-soft text-success',
  'Agreement Done': 'bg-info-soft text-info',
  'On Leave': 'bg-warning-soft text-warning',
  'Under Review': 'bg-warning-soft text-warning',
  Preferred: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400',
  Blocked: 'bg-danger-soft text-danger',
  'In Stock': 'bg-success-soft text-success',
  'Low Stock': 'bg-warning-soft text-warning',
  'Out of Stock': 'bg-danger-soft text-danger',
  Discontinued: 'bg-muted text-muted-foreground',
  'Pending Approval': 'bg-warning-soft text-warning',
  Approved: 'bg-success-soft text-success',
  'PO Issued': 'bg-info-soft text-info',
  'Partially Received': 'bg-amber-500/15 text-amber-700 dark:text-amber-400',
  Rejected: 'bg-danger-soft text-danger',
  'Passed / Accepted': 'bg-success-soft text-success',
  'Accepted with Deviation': 'bg-amber-500/15 text-amber-700 dark:text-amber-400',
  'Under Inspection': 'bg-info-soft text-info',
  'Purchase Receipt': 'bg-primary-soft text-primary-dark',
  'Site Transfer Inward': 'bg-violet-500/15 text-violet-700 dark:text-violet-400',
  'Opening Stock': 'bg-muted text-foreground',
  'Contractor Return': 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400',
  'Contractor Issue': 'bg-blue-500/15 text-blue-700 dark:text-blue-400',
  'Direct Site Execution': 'bg-primary-soft text-primary-dark',
  'Inter-Site Transfer Outward': 'bg-purple-500/15 text-purple-700 dark:text-purple-400',
  'Plant & Equipment Maintenance': 'bg-amber-500/15 text-amber-700 dark:text-amber-400',
  'Scrap / Wastage Write-off': 'bg-danger-soft text-danger',
  'Free Issue (Builder Scope)': 'bg-success-soft text-success',
  'Chargeable to Contractor': 'bg-amber-500/15 text-amber-700 dark:text-amber-400',
  'Recovery on Excess Consumption': 'bg-danger-soft text-danger',
}

export function StatusChip({ status }: { status: string }) {
  return (
    <span className={cn('inline-flex min-h-7 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium', tones[status] ?? 'bg-muted text-muted-foreground')}>
      <span className="size-1.5 rounded-full bg-current" aria-hidden />
      {status}
    </span>
  )
}
