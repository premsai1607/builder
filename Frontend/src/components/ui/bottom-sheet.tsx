import * as Dialog from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export type BottomSheetProps = {
  open: boolean
  onClose: () => void
  title?: string
  description?: string
  children: ReactNode
  footer?: ReactNode
  className?: string
  maxWidth?: string
}

export function BottomSheet({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  className,
  maxWidth = 'sm:max-w-xl'
}: BottomSheetProps) {
  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs transition-opacity duration-200 animate-in fade-in" />
        <Dialog.Content
          className={cn(
            'fixed inset-x-0 bottom-0 z-50 flex max-h-[92vh] flex-col rounded-t-3xl border-t border-border bg-card shadow-2xl transition-all duration-300 animate-in slide-in-from-bottom',
            // On desktop/tablet, center it elegantly
            'sm:inset-auto sm:top-1/2 sm:left-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-3xl sm:border sm:max-h-[88vh] sm:w-full sm:animate-in sm:zoom-in-95',
            maxWidth,
            className
          )}
        >
          {/* Android Drag Handle (Mobile only) */}
          <div className="mx-auto mt-3 h-1 w-10 shrink-0 rounded-full bg-border sm:hidden" />

          {/* Sheet Header */}
          {title ? (
            <div className="flex shrink-0 items-center justify-between border-b border-border px-5 py-3 sm:px-6 sm:py-4">
              <div>
                <Dialog.Title className="text-sm sm:text-base font-semibold tracking-tight text-foreground">
                  {title}
                </Dialog.Title>
                {description ? (
                  <Dialog.Description className="text-xs text-muted-foreground mt-0.5">
                    {description}
                  </Dialog.Description>
                ) : null}
              </div>

              <Dialog.Close asChild>
                <button
                  type="button"
                  onClick={onClose}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition hover:bg-muted hover:text-foreground cursor-pointer"
                  aria-label="Close"
                >
                  <X size={16} />
                </button>
              </Dialog.Close>
            </div>
          ) : null}

          {/* Sheet Body (Scrollable) */}
          <div className="flex-1 overflow-y-auto px-5 py-4 sm:px-6 sm:py-5 text-foreground space-y-4">
            {children}
          </div>

          {/* Sticky Bottom Actions */}
          {footer ? (
            <div className="shrink-0 border-t border-border bg-card/95 px-5 py-3 sm:px-6 sm:py-4 backdrop-blur-md">
              {footer}
            </div>
          ) : null}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
