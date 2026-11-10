import * as Popover from '@radix-ui/react-popover'
import { Check, ChevronDown, Plus } from 'lucide-react'
import { useId, useMemo, useRef, useState } from 'react'
import { Field } from '@/components/ui/input'
import { cn } from '@/lib/utils'

export type SelectOption = {
  value: string
  label: string
  description?: string
}

type SelectProps = {
  label: string
  required?: boolean
  optional?: boolean
  value: string
  onChange: (value: string) => void
  options: SelectOption[]
  placeholder?: string
  error?: string | null
  valid?: boolean
  creatable?: boolean
  onCreate?: (label: string) => void
  onAddNew?: () => void
  addLabel?: string
  pinned?: SelectOption[]
}

export function Select({
  label,
  required,
  optional,
  value,
  onChange,
  options,
  placeholder = 'Select',
  error,
  valid,
  creatable,
  onCreate,
  onAddNew,
  addLabel = 'Add new',
  pinned = [],
}: SelectProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [draft, setDraft] = useState('')
  const [adding, setAdding] = useState(false)
  const listId = useId()
  const listRef = useRef<HTMLUListElement>(null)

  const selected = options.find((option) => option.value === value)

  const visibleOptions = useMemo(() => {
    const text = query.trim().toLowerCase()
    const pin = pinned.filter((option) => options.some((item) => item.value === option.value))
    const rest = options.filter((option) => !pin.some((item) => item.value === option.value))
    const all = [...pin, ...rest]
    if (!text) return all
    return all.filter((option) => `${option.label} ${option.description ?? ''}`.toLowerCase().includes(text))
  }, [options, pinned, query])

  function selectOption(optionValue: string) {
    onChange(optionValue)
    setOpen(false)
    setQuery('')
  }

  function handleCreate() {
    const labelText = draft.trim()
    if (!labelText || !onCreate) return
    onCreate(labelText)
    setDraft('')
    setAdding(false)
    setOpen(false)
  }

  return (
    <Field label={label} required={required} optional={optional} error={error} valid={valid && !open}>
      <Popover.Root
        open={open}
        onOpenChange={(next) => {
          setOpen(next)
          if (!next) {
            setQuery('')
            setAdding(false)
          }
        }}
      >
        <Popover.Trigger asChild>
          <button
            type="button"
            aria-haspopup="listbox"
            aria-expanded={open}
            aria-controls={listId}
            className={cn(
              'flex h-10 sm:h-11 w-full items-center justify-between gap-3 rounded-lg sm:rounded-xl border bg-card px-3 sm:px-3.5 text-left text-xs sm:text-sm shadow-xs transition-colors focus:border-primary focus:ring-1 focus:ring-primary/20 cursor-pointer',
              error ? 'border-danger' : valid ? 'border-success' : 'border-border',
            )}
          >
            <span className={selected ? 'text-foreground' : 'text-muted-foreground'}>{selected?.label ?? placeholder}</span>
            <span className="flex items-center gap-1">
              {valid ? <Check size={16} className="text-success" aria-hidden /> : null}
              <ChevronDown size={16} className="text-muted-foreground" aria-hidden />
            </span>
          </button>
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Content
            align="start"
            sideOffset={6}
            className="z-50 w-(--radix-popover-trigger-width) max-w-sm rounded-xl border border-border bg-card p-2 shadow-popover"
          >
            <div className="relative mb-2">
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search"
                className="w-full h-8 rounded-lg border border-border bg-muted/30 px-3 text-xs text-foreground outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </div>
            <ul
              ref={listRef}
              id={listId}
              role="listbox"
              tabIndex={-1}
              className="max-h-56 overflow-auto py-1 text-xs sm:text-sm"
            >
              {visibleOptions.length === 0 ? (
                <li className="px-3 py-3 text-center text-xs text-muted-foreground">No options found</li>
              ) : (
                visibleOptions.map((option) => {
                  const isSelected = option.value === value
                  return (
                    <li
                      key={option.value}
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => selectOption(option.value)}
                      className={cn(
                        'flex cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 transition active:scale-[0.98]',
                        isSelected ? 'bg-primary/10 font-semibold text-primary' : 'hover:bg-muted text-foreground',
                      )}
                    >
                      <div className="flex flex-col">
                        <span>{option.label}</span>
                        {option.description ? <span className="text-[10px] text-muted-foreground">{option.description}</span> : null}
                      </div>
                      {isSelected ? <Check size={16} className="text-primary" /> : null}
                    </li>
                  )
                })
              )}
            </ul>
            {creatable || onAddNew ? (
              <div className="mt-2 border-t border-border pt-2">
                {adding ? (
                  <div className="flex gap-2">
                    <input
                      value={draft}
                      onChange={(event) => setDraft(event.target.value)}
                      placeholder={`New ${label.toLowerCase()}`}
                      aria-label={`New ${label}`}
                      className="min-h-10 flex-1 rounded-full border border-border px-3.5 text-xs outline-none focus:border-primary"
                      onKeyDown={(event) => {
                        if (event.key === 'Enter') {
                          event.preventDefault()
                          handleCreate()
                        }
                      }}
                    />
                    <button
                      type="button"
                      className="min-h-10 rounded-full bg-primary px-3.5 text-xs font-semibold text-primary-foreground"
                      onClick={handleCreate}
                    >
                      Add
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="flex min-h-10 w-full items-center gap-2 rounded-xl px-3 text-left text-xs font-semibold text-primary transition hover:bg-primary/10"
                    onClick={() => {
                      if (onAddNew && !creatable) {
                        setOpen(false)
                        onAddNew()
                        return
                      }
                      setAdding(true)
                    }}
                  >
                    <Plus size={15} /> {addLabel}
                  </button>
                )}
              </div>
            ) : null}
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
    </Field>
  )
}
