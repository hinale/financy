import { type ComponentProps, useId } from 'react'
import { cn } from '@/lib/cn'

type CheckboxProps = Omit<ComponentProps<'input'>, 'type'> & {
  label: string
}

export function Checkbox({ label, id, className, ...props }: CheckboxProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId

  return (
    <label
      htmlFor={inputId}
      className={cn('inline-flex cursor-pointer items-center gap-2 text-sm text-gray-700', className)}
    >
      <input
        id={inputId}
        type="checkbox"
        className="size-4 cursor-pointer rounded border-gray-300 accent-brand-base"
        {...props}
      />
      {label}
    </label>
  )
}
