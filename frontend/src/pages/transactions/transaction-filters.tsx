import { Search } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Select, type SelectOption } from '@/components/ui/select'
import type { CategoryFields } from '@/graphql/fragments/category'
import type { TransactionTypeValue } from '@/graphql/fragments/transaction'
import {
  formatPeriodLabel,
  listRecentPeriods,
  parsePeriodFilterValue,
  toPeriodFilterValue,
} from '@/lib/format'

export const ALL_FILTER_VALUE = 'all'

export type TransactionFiltersState = {
  search: string
  type: string
  categoryId: string
  period: string
}

type TransactionFiltersProps = {
  filters: TransactionFiltersState
  categories: readonly CategoryFields[]
  onFiltersChange: (filters: TransactionFiltersState) => void
}

const TYPE_FILTER_OPTIONS: readonly SelectOption[] = [
  { value: ALL_FILTER_VALUE, label: 'Todos' },
  { value: 'INCOME', label: 'Entrada' },
  { value: 'EXPENSE', label: 'Saída' },
]

export function isTransactionTypeFilter(
  value: string,
): value is TransactionTypeValue {
  return value === 'INCOME' || value === 'EXPENSE'
}

export function TransactionFilters({
  filters,
  categories,
  onFiltersChange,
}: TransactionFiltersProps) {
  const categoryOptions: SelectOption[] = [
    { value: ALL_FILTER_VALUE, label: 'Todas' },
    ...categories.map((category) => ({
      value: category.id,
      label: category.name,
    })),
  ]
  const periodOptions: SelectOption[] = [
    { value: ALL_FILTER_VALUE, label: 'Todos' },
    ...listRecentPeriods().map((period) => ({
      value: toPeriodFilterValue(period),
      label: formatPeriodLabel(period),
    })),
  ]

  function updateFilter<Key extends keyof TransactionFiltersState>(
    key: Key,
    value: TransactionFiltersState[Key],
  ) {
    onFiltersChange({
      ...filters,
      [key]: value,
    })
  }

  return (
    <section
      aria-label="Filtros de transações"
      className="grid gap-4 rounded-xl border border-gray-200 bg-white p-4 sm:grid-cols-2 sm:p-6 xl:grid-cols-4"
    >
      <Input
        label="Buscar"
        icon={Search}
        placeholder="Buscar por descrição"
        value={filters.search}
        onChange={(event) => updateFilter('search', event.target.value)}
      />
      <Select
        label="Tipo"
        options={TYPE_FILTER_OPTIONS}
        value={filters.type}
        onValueChange={(value) => updateFilter('type', value)}
      />
      <Select
        label="Categoria"
        options={categoryOptions}
        value={filters.categoryId}
        onValueChange={(value) => updateFilter('categoryId', value)}
      />
      <Select
        label="Período"
        options={periodOptions}
        value={filters.period}
        onValueChange={(value) => {
          if (value === ALL_FILTER_VALUE || parsePeriodFilterValue(value)) {
            updateFilter('period', value)
          }
        }}
      />
    </section>
  )
}
