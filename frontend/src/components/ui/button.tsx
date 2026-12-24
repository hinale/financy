import { cva, type VariantProps } from 'class-variance-authority'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'

const buttonVariants = cva(
  'inline-flex shrink-0 items-center justify-center gap-2 rounded-lg font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand-base focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        primary: 'bg-brand-base text-white hover:bg-brand-dark',
        outline:
          'border border-gray-300 bg-white text-gray-700 hover:bg-gray-200',
        link: 'h-auto px-0 text-brand-base underline-offset-4 hover:underline',
      },
      size: {
        md: 'h-12 px-4 text-base',
        sm: 'h-9 px-3 text-sm',
      },
    },
    compoundVariants: [
      { variant: 'link', size: 'md', className: 'h-auto px-0' },
      { variant: 'link', size: 'sm', className: 'h-auto px-0' },
    ],
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
)

type ButtonProps = ComponentProps<'button'> & VariantProps<typeof buttonVariants>

export function Button({
  className,
  variant,
  size,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  )
}

const iconButtonVariants = cva(
  'inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-gray-300 bg-white transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand-base focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4',
  {
    variants: {
      tone: {
        neutral: 'text-gray-700 hover:bg-gray-200',
        danger: 'text-danger hover:bg-red-light',
      },
    },
    defaultVariants: {
      tone: 'neutral',
    },
  },
)

type IconButtonProps = ComponentProps<'button'> &
  VariantProps<typeof iconButtonVariants> & {
    label: string
  }

export function IconButton({
  className,
  tone,
  label,
  type = 'button',
  ...props
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cn(iconButtonVariants({ tone }), className)}
      {...props}
    />
  )
}
