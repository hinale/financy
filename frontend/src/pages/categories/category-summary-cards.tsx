import { ArrowDownUp, Tag } from 'lucide-react'
import { CategoryIcon } from '@/components/ui/category-icon'
import type { CategoryFields } from '@/graphql/fragments/category'
import { getMostUsedCategory, getTotalTransactions } from '@/pages/categories/category-totals'

const EMPTY_MOST_USED_LABEL = '—'

type CategorySummaryCardsProps = {
  categories: readonly CategoryFields[]
}

type SummaryCardProps = {
  label: string
  value: string
  icon: typeof Tag
}

function SummaryCard({ label, value, icon: Icon }: SummaryCardProps) {
  return (
    <article className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white px-6 py-5">
      <Icon aria-hidden="true" className="size-6 shrink-0 text-gray-500" />
      <div className="flex min-w-0 flex-col">
        <p className="truncate text-2xl font-bold text-gray-800">{value}</p>
        <h2 className="text-xs font-medium tracking-wide text-gray-500 uppercase">
          {label}
        </h2>
      </div>
    </article>
  )
}

export function CategorySummaryCards({ categories }: CategorySummaryCardsProps) {
  const totalCategories = String(categories.length)
  const totalTransactions = String(getTotalTransactions(categories))
  const mostUsedCategory = getMostUsedCategory(categories)

  return (
    <section aria-label="Resumo das categorias" className="grid gap-4 md:grid-cols-3">
      <SummaryCard
        label="Total de categorias"
        value={totalCategories}
        icon={Tag}
      />
      <SummaryCard
        label="Total de transações"
        value={totalTransactions}
        icon={ArrowDownUp}
      />
      <article className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white px-6 py-5">
        {mostUsedCategory ? (
          <CategoryIcon
            icon={mostUsedCategory.icon}
            color={mostUsedCategory.color}
            className="size-8 rounded-md"
          />
        ) : (
          <Tag aria-hidden="true" className="size-6 shrink-0 text-gray-500" />
        )}
        <div className="flex min-w-0 flex-col">
          <p className="truncate text-2xl font-bold text-gray-800">
            {mostUsedCategory?.name ?? EMPTY_MOST_USED_LABEL}
          </p>
          <h2 className="text-xs font-medium tracking-wide text-gray-500 uppercase">
            Categoria mais utilizada
          </h2>
        </div>
      </article>
    </section>
  )
}
