import { LayoutGrid, List, Search, X } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface FilterChipOption {
  value: string
  label: string
}

export interface FilterGroup {
  key: string
  value: string
  onChange: (value: string) => void
  options: FilterChipOption[]
}

interface AndroidFilterBarProps {
  search: string
  onSearchChange: (value: string) => void
  searchPlaceholder?: string
  filters?: FilterGroup[]
  viewMode?: 'grid' | 'list'
  onViewModeChange?: (mode: 'grid' | 'list') => void
}

export function AndroidFilterBar({
  search,
  onSearchChange,
  searchPlaceholder = 'Search...',
  filters = [],
  viewMode,
  onViewModeChange,
}: AndroidFilterBarProps) {
  return (
    <div className="space-y-2.5">
      {/* Row 1: Material 3 Pill Search Bar + Segmented View Toggle */}
      <div className="flex items-center gap-2">
        <div className="flex h-11 min-w-0 flex-1 items-center gap-2.5 rounded-full border border-border bg-card px-4 shadow-xs focus-within:border-primary focus-within:ring-1 focus-within:ring-primary/30 transition-all">
          <Search size={17} className="shrink-0 text-muted-foreground" />
          <input
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className="min-w-0 flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none [&::-webkit-search-cancel-button]:hidden"
          />
          {search ? (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground hover:text-foreground active:scale-90 transition cursor-pointer"
            >
              <X size={13} />
            </button>
          ) : null}
        </div>

        {viewMode && onViewModeChange ? (
          <div className="flex h-11 shrink-0 items-center rounded-full border border-border bg-card p-1 shadow-xs">
            <button
              type="button"
              aria-pressed={viewMode === 'grid'}
              aria-label="Card grid"
              onClick={() => onViewModeChange('grid')}
              className={cn(
                'flex h-9 w-9 items-center justify-center rounded-full transition-colors cursor-pointer active:scale-95',
                viewMode === 'grid'
                  ? 'bg-primary text-primary-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              <LayoutGrid size={16} />
            </button>
            <button
              type="button"
              aria-pressed={viewMode === 'list'}
              aria-label="List"
              onClick={() => onViewModeChange('list')}
              className={cn(
                'flex h-9 w-9 items-center justify-center rounded-full transition-colors cursor-pointer active:scale-95',
                viewMode === 'list'
                  ? 'bg-primary text-primary-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              <List size={16} />
            </button>
          </div>
        ) : null}
      </div>

      {/* Row 2: Horizontal Scrollable Material 3 Filter Chips */}
      {filters.length > 0 ? (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {filters.map((group, groupIndex) => (
            <div key={group.key} className="flex items-center gap-1.5 shrink-0">
              {groupIndex > 0 ? (
                <span className="mx-1 h-4 w-px shrink-0 bg-border" aria-hidden="true" />
              ) : null}
              {group.options.map((opt) => {
                const active = group.value === opt.value
                return (
                  <button
                    key={`${group.key}-${opt.value}`}
                    type="button"
                    onClick={() => group.onChange(opt.value)}
                    className={cn(
                      'h-8 shrink-0 whitespace-nowrap rounded-full px-3.5 text-xs font-medium transition-all active:scale-95 cursor-pointer',
                      active
                        ? 'bg-primary text-primary-foreground shadow-xs'
                        : 'border border-border bg-card text-foreground/80 hover:bg-muted/60 hover:text-foreground',
                    )}
                  >
                    {opt.label}
                  </button>
                )
              })}
            </div>
          ))}
        </div>
      ) : null}
    </div>
  )
}
