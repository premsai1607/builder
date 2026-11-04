import type { ReactNode } from 'react'
import { Sparkline } from '@/components/sparkline'

export function StatCard({
  label,
  value,
  hint,
  trend,
  spark,
}: {
  label: string
  value: ReactNode
  hint: string
  trend?: ReactNode
  spark: number[]
}) {
  return (
    <article className="rounded-2xl border border-border/80 bg-card p-4 shadow-xs transition-all duration-200 hover:border-primary/40 hover:shadow-sm sm:rounded-3xl sm:p-5 active:scale-[0.99]">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">{label}</p>
        <Sparkline data={spark} />
      </div>
      <p className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-[1.75rem] tabular-nums">{value}</p>
      <p className="mt-2 text-xs text-muted-foreground">
        {trend}
        {trend ? ' · ' : null}
        {hint}
      </p>
    </article>
  )
}
