import * as SelectPrimitive from '@radix-ui/react-select'
import { Check, ChevronDown, type LucideIcon } from 'lucide-react'
import { useId } from 'react'
import { cn } from '@/lib/cn'

export type SelectOption = {
  value: string
  label: string
}

type SelectProps = {
  label: string
  options: readonly SelectOption[]
  value?: string
  onValueChange?: (value: string) => void
  placeholder?: string
  icon?: LucideIcon
  helperText?: string
  errorMessage?: string
  disabled?: boolean
  name?: string
}

export function Select({
  label,
  options,
  value,
  onValueChange,
  placeholder,
  icon: Icon,
  helperText,
  errorMessage,
  disabled,
  name,
}: SelectProps) {
  const triggerId = useId()
  const descriptionId = `${triggerId}-description`
  const hasError = Boolean(errorMessage)
  const description = errorMessage ?? helperText

  return (
    <div className="flex w-full flex-col gap-2">
      <label
        htmlFor={triggerId}
        className={cn(
          'text-sm font-medium text-gray-700',
          hasError && 'text-danger',
          disabled && 'text-gray-400',
        )}
      >
        {label}
      </label>

      <SelectPrimitive.Root
        value={value}
        onValueChange={onValueChange}
        disabled={disabled}
        name={name}
      >
        <SelectPrimitive.Trigger
          id={triggerId}
          aria-invalid={hasError || undefined}
          aria-describedby={description ? descriptionId : undefined}
          className={cn(
            'group flex h-12 w-full items-center gap-3 rounded-lg border border-gray-300 bg-white px-3 text-left text-base text-gray-800 outline-none transition-colors',
            'focus:border-brand-base data-[state=open]:border-brand-base data-[placeholder]:text-gray-400',
            hasError && 'border-danger focus:border-danger',
            disabled && 'cursor-not-allowed bg-gray-100 text-gray-400',
          )}
        >
          {Icon && (
            <Icon
              aria-hidden="true"
              className="size-4 shrink-0 text-gray-400 group-focus:text-brand-base"
            />
          )}
          <span className="min-w-0 flex-1 truncate">
            <SelectPrimitive.Value placeholder={placeholder} />
          </span>
          <SelectPrimitive.Icon asChild>
            <ChevronDown aria-hidden="true" className="size-4 text-gray-400" />
          </SelectPrimitive.Icon>
        </SelectPrimitive.Trigger>

        <SelectPrimitive.Portal>
          <SelectPrimitive.Content
            position="popper"
            sideOffset={4}
            className="z-50 max-h-72 w-[var(--radix-select-trigger-width)] overflow-hidden rounded-lg border border-gray-200 bg-white shadow-lg"
          >
            <SelectPrimitive.Viewport className="p-1">
              {options.map((option) => (
                <SelectPrimitive.Item
                  key={option.value}
                  value={option.value}
                  className="flex h-10 cursor-pointer items-center justify-between gap-2 rounded-md px-3 text-sm text-gray-700 outline-none select-none data-[highlighted]:bg-gray-100 data-[state=checked]:font-medium data-[state=checked]:text-gray-800"
                >
                  <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
                  <SelectPrimitive.ItemIndicator>
                    <Check aria-hidden="true" className="size-4 text-brand-base" />
                  </SelectPrimitive.ItemIndicator>
                </SelectPrimitive.Item>
              ))}
            </SelectPrimitive.Viewport>
          </SelectPrimitive.Content>
        </SelectPrimitive.Portal>
      </SelectPrimitive.Root>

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
