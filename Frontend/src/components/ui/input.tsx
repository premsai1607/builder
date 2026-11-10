import { AlertTriangle, Check, Eye, EyeOff, Minus, Plus } from 'lucide-react'
import { useState, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

export type FieldProps = {
  label: string
  required?: boolean
  optional?: boolean
  error?: string | null
  valid?: boolean
  hint?: string
  children: ReactNode
  className?: string
}

export function Field({ label, required, optional, error, valid, hint, children, className }: FieldProps) {
  return (
    <label className={cn('flex flex-col gap-1.5 text-xs sm:text-sm', className)}>
      <div className="flex items-center justify-between">
        <span className="font-semibold text-foreground text-xs sm:text-sm tracking-tight">
          {label}
          {required ? <span className="text-danger ml-0.5">*</span> : null}
        </span>
        {optional ? <span className="text-[11px] font-normal text-muted-foreground">Optional</span> : null}
      </div>

      {children}

      {error ? (
        <span className="flex items-center gap-1.5 text-xs text-danger font-medium mt-0.5" role="alert">
          <AlertTriangle size={13} className="shrink-0" />
          <span>{error}</span>
        </span>
      ) : hint ? (
        <span className="text-xs text-muted-foreground mt-0.5">{hint}</span>
      ) : null}
      <span className="sr-only">{valid ? `${label} looks good` : ''}</span>
    </label>
  )
}

export const controlClass =
  'w-full min-h-11 sm:min-h-12 rounded-xl sm:rounded-2xl border bg-card px-3.5 text-xs sm:text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 shadow-xs'

export type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  required?: boolean
  optional?: boolean
  error?: string | null
  valid?: boolean
  hint?: string
  secret?: boolean
  leftIcon?: ReactNode
  rightIcon?: ReactNode
}

export function Input({
  label,
  required,
  optional,
  error,
  valid,
  hint,
  secret,
  leftIcon,
  rightIcon,
  className,
  id,
  ...props
}: TextFieldProps) {
  const [visible, setVisible] = useState(false)
  const inputId = id ?? props.name

  return (
    <Field label={label} required={required} optional={optional} error={error} valid={valid} hint={hint}>
      <span className="relative flex items-center">
        {leftIcon ? (
          <span className="pointer-events-none absolute left-3.5 text-muted-foreground">{leftIcon}</span>
        ) : null}
        <input
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${inputId}-error` : undefined}
          className={cn(
            controlClass,
            leftIcon ? 'pl-10' : '',
            rightIcon || secret || valid ? 'pr-10' : '',
            error ? 'border-danger bg-danger/5 pr-10 focus:border-danger focus:ring-danger/20' : valid ? 'border-success pr-10' : 'border-border',
            className
          )}
          {...props}
          type={secret ? (visible ? 'text' : 'password') : props.type}
        />
        {secret ? (
          <button
            type="button"
            className="absolute right-2 flex h-10 w-10 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted"
            aria-label={visible ? `Hide ${label}` : `Show ${label}`}
            onClick={() => setVisible((current) => !current)}
          >
            {visible ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        ) : rightIcon ? (
          <span className="pointer-events-none absolute right-3.5 text-muted-foreground">{rightIcon}</span>
        ) : valid ? (
          <Check className="pointer-events-none absolute right-3 text-success" size={18} aria-hidden />
        ) : null}
      </span>
    </Field>
  )
}

export type AreaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string
  required?: boolean
  optional?: boolean
  error?: string | null
  valid?: boolean
  hint?: string
}

export function Textarea({ label, required, optional, error, valid, hint, className, id, ...props }: AreaProps) {
  const areaId = id ?? props.name
  return (
    <Field label={label} required={required} optional={optional} error={error} valid={valid} hint={hint}>
      <textarea
        id={areaId}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${areaId}-error` : undefined}
        className={cn(
          controlClass,
          'min-h-24 py-2.5',
          error ? 'border-danger bg-danger/5 focus:border-danger focus:ring-danger/20' : valid ? 'border-success' : 'border-border',
          className
        )}
        {...props}
      />
    </Field>
  )
}

export const TextArea = Textarea

export type MoneyProps = {
  label: string
  required?: boolean
  optional?: boolean
  value: string
  onChange: (value: string) => void
  error?: string | null
  valid?: boolean
  name?: string
  hint?: string
  placeholder?: string
}

export function MoneyField({
  label,
  required,
  optional,
  value,
  onChange,
  error,
  valid,
  name,
  hint,
  placeholder = '0'
}: MoneyProps) {
  return (
    <Field label={label} required={required} optional={optional} error={error} valid={valid} hint={hint}>
      <div
        className={cn(
          'flex min-h-11 sm:min-h-12 w-full items-center overflow-hidden rounded-xl sm:rounded-2xl border bg-card transition-all shadow-xs focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20',
          error ? 'border-danger bg-danger/5 focus-within:border-danger focus-within:ring-danger/20' : valid ? 'border-success' : 'border-border'
        )}
      >
        <span className="flex min-h-11 sm:min-h-12 w-10 shrink-0 items-center justify-center border-r border-border/80 bg-muted/40 font-bold text-xs sm:text-sm text-foreground">
          ₹
        </span>
        <input
          name={name}
          inputMode="numeric"
          placeholder={placeholder}
          aria-invalid={error ? true : undefined}
          value={value}
          onChange={(event) => onChange(event.target.value.replace(/[^\d,]/g, ''))}
          className="w-full bg-transparent px-3 py-2 text-xs sm:text-sm font-semibold text-foreground outline-none placeholder:text-muted-foreground"
        />
        {valid ? <Check className="mr-3 text-success shrink-0" size={18} /> : null}
      </div>
    </Field>
  )
}

export type PhoneProps = {
  label: string
  required?: boolean
  optional?: boolean
  value: string
  onChange: (value: string) => void
  error?: string | null
  valid?: boolean
  name?: string
  hint?: string
  countryCode?: string
}

export function PhoneField({
  label,
  required,
  optional,
  value,
  onChange,
  error,
  valid,
  name,
  hint,
  countryCode = '+91'
}: PhoneProps) {
  return (
    <Field label={label} required={required} optional={optional} error={error} valid={valid} hint={hint}>
      <div
        className={cn(
          'flex min-h-11 sm:min-h-12 w-full items-center overflow-hidden rounded-xl sm:rounded-2xl border bg-card transition-all shadow-xs focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20',
          error ? 'border-danger bg-danger/5 focus-within:border-danger focus-within:ring-danger/20' : valid ? 'border-success' : 'border-border'
        )}
      >
        <span className="flex min-h-11 sm:min-h-12 px-3 shrink-0 items-center justify-center border-r border-border/80 bg-muted/40 font-bold text-xs sm:text-sm text-foreground">
          {countryCode}
        </span>
        <input
          name={name}
          type="tel"
          inputMode="tel"
          placeholder="98765 43210"
          aria-invalid={error ? true : undefined}
          value={value}
          onChange={(event) => onChange(event.target.value.replace(/[^\d\s]/g, ''))}
          className="w-full bg-transparent px-3 py-2 text-xs sm:text-sm font-medium text-foreground outline-none placeholder:text-muted-foreground tracking-wide"
        />
        {valid ? <Check className="mr-3 text-success shrink-0" size={18} /> : null}
      </div>
    </Field>
  )
}

export type DateProps = {
  label: string
  required?: boolean
  optional?: boolean
  value: string
  onChange: (value: string) => void
  error?: string | null
  valid?: boolean
  name?: string
  hint?: string
}

export function DateField({ label, required, optional, value, onChange, error, valid, name, hint }: DateProps) {
  return (
    <Field label={label} required={required} optional={optional} error={error} valid={valid} hint={hint}>
      <input
        type="date"
        name={name}
        value={value}
        aria-invalid={error ? true : undefined}
        onChange={(event) => onChange(event.target.value)}
        className={cn(
          controlClass,
          error ? 'border-danger bg-danger/5 focus:border-danger focus:ring-danger/20' : valid ? 'border-success' : 'border-border'
        )}
      />
    </Field>
  )
}

export type StepperProps = {
  label: string
  required?: boolean
  optional?: boolean
  value: number
  unit?: string
  min?: number
  max?: number
  step?: number
  onChange: (val: number) => void
  hint?: string
  error?: string | null
}

export function QuantityStepper({
  label,
  required,
  optional,
  value,
  unit = 'units',
  min = 1,
  max,
  step = 1,
  onChange,
  hint,
  error
}: StepperProps) {
  const handleDec = () => {
    if (min !== undefined && value <= min) return
    onChange(Math.max(min ?? 0, value - step))
  }

  const handleInc = () => {
    if (max !== undefined && value >= max) return
    onChange(value + step)
  }

  return (
    <Field label={label} required={required} optional={optional} error={error} hint={hint}>
      <div className="flex items-center gap-3">
        {/* Decrement Button */}
        <button
          type="button"
          onClick={handleDec}
          disabled={min !== undefined && value <= min}
          className="flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-xl sm:rounded-2xl border border-border bg-card text-foreground shadow-xs transition hover:bg-muted active:scale-95 disabled:opacity-40 cursor-pointer"
        >
          <Minus size={18} />
        </button>

        {/* Value Box */}
        <div className="flex flex-1 min-h-11 sm:min-h-12 items-center justify-center rounded-xl sm:rounded-2xl border border-border bg-card px-4 shadow-xs text-center">
          <input
            type="number"
            value={value || ''}
            onChange={(e) => onChange(Number(e.target.value) || 0)}
            className="w-20 bg-transparent text-center font-bold text-sm sm:text-base text-foreground outline-none"
          />
          <span className="ml-1 text-xs text-muted-foreground font-medium">{unit}</span>
        </div>

        {/* Increment Button */}
        <button
          type="button"
          onClick={handleInc}
          disabled={max !== undefined && value >= max}
          className="flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-xl sm:rounded-2xl bg-primary text-primary-foreground shadow-xs transition hover:opacity-90 active:scale-95 disabled:opacity-40 cursor-pointer"
        >
          <Plus size={18} />
        </button>
      </div>
    </Field>
  )
}

export type PillOption = {
  value: string
  label: string
}

export type PillSelectProps = {
  label: string
  required?: boolean
  optional?: boolean
  options: PillOption[]
  value: string
  onChange: (val: string) => void
  error?: string | null
  hint?: string
}

export function PillSelect({
  label,
  required,
  optional,
  options,
  value,
  onChange,
  error,
  hint
}: PillSelectProps) {
  return (
    <Field label={label} required={required} optional={optional} error={error} hint={hint}>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => {
          const isSelected = opt.value === value
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChange(opt.value)}
              className={cn(
                'flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-all shadow-xs cursor-pointer active:scale-95',
                isSelected
                  ? 'bg-primary text-primary-foreground border border-primary shadow-sm'
                  : 'bg-card border border-border text-foreground hover:bg-muted/50'
              )}
            >
              {isSelected ? <Check size={14} className="shrink-0" /> : null}
              <span>{opt.label}</span>
            </button>
          )
        })}
      </div>
    </Field>
  )
}

export type ToggleCardProps = {
  title: string
  description?: string
  checked: boolean
  onChange: (checked: boolean) => void
  className?: string
}

export function ToggleCard({ title, description, checked, onChange, className }: ToggleCardProps) {
  return (
    <div
      onClick={() => onChange(!checked)}
      className={cn(
        'flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-border bg-card p-3.5 sm:p-4 shadow-xs transition hover:border-primary/40 active:scale-[0.99]',
        className
      )}
    >
      <div className="min-w-0 flex-1">
        <p className="text-xs sm:text-sm font-bold text-foreground leading-tight">{title}</p>
        {description ? <p className="mt-0.5 text-[11px] text-muted-foreground">{description}</p> : null}
      </div>

      <div
        className={cn(
          'relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out',
          checked ? 'bg-primary' : 'bg-muted'
        )}
      >
        <span
          className={cn(
            'pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out',
            checked ? 'translate-x-5' : 'translate-x-0'
          )}
        />
      </div>
    </div>
  )
}

export type RadioCardProps = {
  title: string
  description?: string
  selected: boolean
  onClick: () => void
  trailing?: ReactNode
}

export function RadioCard({ title, description, selected, onClick, trailing }: RadioCardProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        'flex cursor-pointer items-center justify-between gap-3 rounded-2xl border p-3.5 sm:p-4 shadow-xs transition-all active:scale-[0.99]',
        selected
          ? 'border-primary bg-primary/5 shadow-sm'
          : 'border-border bg-card hover:border-border/80 hover:bg-muted/20'
      )}
    >
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <div
          className={cn(
            'flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-all',
            selected ? 'border-primary' : 'border-muted-foreground/40'
          )}
        >
          {selected ? <span className="h-2.5 w-2.5 rounded-full bg-primary" /> : null}
        </div>
        <div className="min-w-0">
          <p className="text-xs sm:text-sm font-bold text-foreground leading-tight">{title}</p>
          {description ? <p className="mt-0.5 text-[11px] text-muted-foreground">{description}</p> : null}
        </div>
      </div>

      {trailing ? <div className="shrink-0">{trailing}</div> : null}
    </div>
  )
}

export type StepProgressProps = {
  currentStep: number
  totalSteps: number
  stepTitle: string
}

export function StepProgress({ currentStep, totalSteps, stepTitle }: StepProgressProps) {
  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold text-primary">
        Step {currentStep} of {totalSteps} · <span className="text-muted-foreground">{stepTitle}</span>
      </p>
      <div className="flex items-center gap-2">
        {Array.from({ length: totalSteps }).map((_, idx) => (
          <div
            key={idx}
            className={cn(
              'h-1 rounded-full flex-1 transition-all',
              idx < currentStep ? 'bg-primary' : 'bg-muted'
            )}
          />
        ))}
      </div>
    </div>
  )
}

export type BottomActionBarProps = {
  onCancel?: () => void
  cancelLabel?: string
  onSubmit?: () => void
  submitLabel?: string
  loading?: boolean
  submitDisabled?: boolean
  secondaryAction?: ReactNode
}

export function BottomActionBar({
  onCancel,
  cancelLabel = 'Cancel',
  onSubmit,
  submitLabel = 'Continue',
  loading,
  submitDisabled,
  secondaryAction
}: BottomActionBarProps) {
  return (
    <div className="sticky bottom-0 z-20 -mx-4 -mb-4 mt-6 flex items-center gap-3 border-t border-border bg-card/95 px-4 py-3.5 backdrop-blur-md">
      {secondaryAction ?? (
        onCancel ? (
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="flex-1 min-h-11 sm:min-h-12 rounded-xl sm:rounded-2xl border border-border bg-card px-4 font-bold text-xs sm:text-sm text-foreground transition hover:bg-muted active:scale-95 disabled:opacity-50 cursor-pointer"
          >
            {cancelLabel}
          </button>
        ) : null
      )}

      {onSubmit ? (
        <button
          type="button"
          onClick={onSubmit}
          disabled={loading || submitDisabled}
          className="flex-2 min-h-11 sm:min-h-12 items-center justify-center gap-2 rounded-xl sm:rounded-2xl bg-primary px-5 font-bold text-xs sm:text-sm text-primary-foreground shadow-sm transition hover:opacity-90 active:scale-95 disabled:opacity-50 cursor-pointer flex"
        >
          {loading ? (
            <span className="size-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
          ) : (
            <span>{submitLabel}</span>
          )}
        </button>
      ) : null}
    </div>
  )
}
