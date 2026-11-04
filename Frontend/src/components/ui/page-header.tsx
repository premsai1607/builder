import type { ReactNode } from 'react'
import { Plus } from 'lucide-react'

export function PageHeader({
  title,
  description,
  children,
}: {
  title: string
  description?: string
  children?: ReactNode
}) {
  return (
    <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">{title}</h1>
        {description ? (
          <p className="mt-1 text-xs text-muted-foreground sm:text-sm">{description}</p>
        ) : null}
      </div>
      {children ? <div className="hidden sm:flex sm:items-center sm:gap-2">{children}</div> : null}
    </div>
  )
}

export function Fab({
  label,
  onClick,
  showLabel = false,
}: {
  label: string
  onClick: () => void
  showLabel?: boolean
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="fixed right-4 bottom-22 z-40 flex h-14 min-w-14 items-center justify-center gap-2 rounded-2xl bg-primary px-4 text-primary-foreground shadow-lg shadow-primary/30 transition-all duration-200 hover:shadow-xl active:scale-95 cursor-pointer sm:right-8 sm:bottom-22"
    >
      <Plus size={24} className="stroke-[2.5]" />
      {showLabel ? <span className="text-xs font-semibold">{label}</span> : null}
    </button>
  )
}
