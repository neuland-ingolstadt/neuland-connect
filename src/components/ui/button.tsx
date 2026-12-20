import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import * as React from 'react'
import { cn } from '#/lib/utils'

const buttonVariants = cva(
  'inline-flex max-w-full min-w-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap font-mono text-sm font-bold tracking-tight transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terminal-cyan/40 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default:
          'glow-cta border border-terminal-cta bg-terminal-cta text-terminal-cta-fg hover:brightness-110',
        destructive:
          'border border-destructive/50 bg-destructive/90 text-destructive-foreground hover:bg-destructive',
        outline:
          'border border-[var(--terminal-outline-border)] bg-transparent text-[var(--terminal-outline-fg)] hover:bg-[var(--terminal-outline-hover-bg)] hover:text-[var(--terminal-outline-hover-fg)] hover:shadow-[0_0_16px_rgba(35,255,136,0.28)]',
        secondary:
          'border border-terminal-window-border bg-terminal-card text-terminal-text hover:border-terminal-ink/40',
        ghost:
          'text-terminal-text hover:bg-terminal-card hover:text-terminal-ink',
        link: 'text-terminal-ink underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-10 px-4 py-2',
        sm: 'h-9 px-3 text-xs',
        lg: 'h-11 px-4 sm:px-8',
        icon: 'h-10 w-10',
        'icon-sm': 'h-9 w-9 px-0',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button'
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  },
)
Button.displayName = 'Button'

export { Button, buttonVariants }
