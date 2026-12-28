import { ChevronRight, Tags } from 'lucide-react'
import { Link } from 'react-router-dom'
import { EmptyState } from '@/components/ui/empty-state'
import { Tag } from '@/components/ui/tag'
import type { CategorySummaryFields } from '@/graphql/queries/dashboard'
import { formatCurrencyFromCents } from '@/lib/format'
import { ROUTE_PATH } from '@/routes/paths'

const SINGLE_ITEM_COUNT = 1

type CategorySummaryListProps = {
  categorySummaries: readonly CategorySummaryFields[]
}

function formatItemsCount(itemsCount: number): string {
  if (itemsCount === SINGLE_ITEM_COUNT) {
    return '1 item'
  }

  return `${itemsCount} itens`
}

export function CategorySummaryList({
  categorySummaries,
}: CategorySummaryListProps) {
  const hasCategories = categorySummaries.length > 0

  return (
    <section
      aria-labelledby="category-summary-title"
      className="flex h-fit flex-col overflow-hidden rounded-xl border border-gray-200 bg-white"
    >
      <header className="flex items-center justify-between gap-4 border-b border-gray-200 px-4 py-4 sm:px-6">
        <h2
          id="category-summary-title"
          className="text-xs font-medium tracking-wide text-gray-500 uppercase"
        >
          Categorias
        </h2>
        <Link
          to={ROUTE_PATH.CATEGORIES}
          className="inline-flex items-center gap-1 text-sm font-medium text-brand-base hover:underline"
        >
          Gerenciar
          <ChevronRight aria-hidden="true" className="size-4" />
        </Link>
      </header>

      {hasCategories ? (
        <ul className="divide-y divide-gray-200">
          {categorySummaries.map((summary) => (
            <li
              key={summary.category.id}
              className="flex flex-wrap items-center gap-3 px-4 py-4 sm:px-6"
            >
              <Tag color={summary.category.color}>{summary.category.name}</Tag>
              <span className="ml-auto text-sm text-gray-500">
                {formatItemsCount(summary.itemsCount)}
              </span>
              <span className="text-sm font-semibold text-gray-800">
                {formatCurrencyFromCents(summary.total)}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          icon={Tags}
          title="Nenhuma categoria ainda"
          description="Crie categorias para organizar suas transações."
          action={
            <Link
              to={ROUTE_PATH.CATEGORIES}
              className="text-sm font-medium text-brand-base hover:underline"
            >
              Ir para categorias
            </Link>
          }
        />
      )}
    </section>
  )
}
