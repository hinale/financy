import { CircleArrowDown, CircleArrowUp } from 'lucide-react'
import { cn } from '@/lib/cn'

export type TransactionTypeValue = 'INCOME' | 'EXPENSE'

type TransactionTypeLabelProps = {
  type: TransactionTypeValue
  className?: string
}

const TRANSACTION_TYPE_DISPLAY = {
  INCOME: {
    label: 'Entrada',
    icon: CircleArrowUp,
    className: 'text-success',
  },
  EXPENSE: {
    label: 'Saída',
    icon: CircleArrowDown,
    className: 'text-danger',
  },
} as const

export function TransactionTypeLabel({ type, className }: TransactionTypeLabelProps) {
  const display = TRANSACTION_TYPE_DISPLAY[type]
  const Icon = display.icon

  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 text-sm font-medium',
        display.className,
        className,
      )}
    >
      <Icon aria-hidden="true" className="size-4" />
      {display.label}
    </span>
  )
}
