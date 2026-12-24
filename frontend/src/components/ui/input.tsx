import type { LucideIcon } from 'lucide-react'
import { type ComponentProps, type ReactNode, useId } from 'react'
import { cn } from '@/lib/cn'

type InputProps = ComponentProps<'input'> & {
  label: string
  icon?: LucideIcon
  helperText?: string
  errorMessage?: string
  endAdornment?: ReactNode
}

export function Input({
  label,
  icon: Icon,
  helperText,
  errorMessage,
  endAdornment,
  className,
  id,
  disabled,
  ...props
}: InputProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const descriptionId = `${inputId}-description`
  const hasError = Boolean(errorMessage)
  const description = errorMessage ?? helperText

  return (
    <div className="flex w-full flex-col gap-2">
      <label
        htmlFor={inputId}
        className={cn(
          'text-sm font-medium text-gray-700',
          hasError && 'text-danger',
          disabled && 'text-gray-400',
        )}
      >
        {label}
      </label>

      <div
        className={cn(
          'group flex h-12 items-center gap-3 rounded-lg border border-gray-300 bg-white px-3 transition-colors',
          'focus-within:border-brand-base',
          hasError && 'border-danger focus-within:border-danger',
          disabled && 'cursor-not-allowed bg-gray-100',
        )}
      >
        {Icon && (
          <Icon
            aria-hidden="true"
            className={cn(
              'size-4 shrink-0 text-gray-400 group-focus-within:text-brand-base',
              hasError && 'text-danger group-focus-within:text-danger',
            )}
          />
        )}

        <input
          id={inputId}
          disabled={disabled}
          aria-invalid={hasError || undefined}
          aria-describedby={description ? descriptionId : undefined}
          className={cn(
            'h-full w-full min-w-0 bg-transparent text-base text-gray-800 outline-none placeholder:text-gray-400 disabled:cursor-not-allowed disabled:text-gray-400',
            className,
          )}
          {...props}
        />

        {endAdornment}
      </div>

      {description && (
        <p
          id={descriptionId}
          className={cn('text-xs text-gray-500', hasError && 'text-danger')}
        >
          {description}
        </p>
      )}
    </div>
  )
}
