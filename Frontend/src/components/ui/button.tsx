import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import type { ButtonHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-lg sm:rounded-xl text-xs sm:text-sm font-medium transition-colors duration-150 disabled:pointer-events-none disabled:opacity-50 cursor-pointer',
  {
    variants: {
      variant: {
        primary: 'bg-primary text-primary-foreground shadow-xs hover:opacity-90 active:opacity-95',
        secondary: 'border border-border bg-card text-foreground hover:bg-muted active:bg-muted/80',
        ghost: 'bg-transparent text-foreground hover:bg-muted',
        danger: 'bg-danger-solid text-white hover:brightness-95',
      },
      size: {
        md: 'h-10 px-4 sm:h-11 sm:px-5',
        sm: 'h-9 px-3 text-xs',
        icon: 'h-9 w-9 sm:h-10 sm:w-10 rounded-lg',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
)

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }

export function Button({ className, variant, size, asChild = false, type = 'button', ...props }: ButtonProps) {
  const Comp = asChild ? Slot : 'button'
  return <Comp className={cn(buttonVariants({ variant, size }), className)} {...(asChild ? props : { ...props, type })} />
}

export { buttonVariants }
