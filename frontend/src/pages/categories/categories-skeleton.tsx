import { cn } from '@/lib/cn'

const SUMMARY_CARD_COUNT = 3
const CATEGORY_CARD_PLACEHOLDER_COUNT = 8

function PulseBlock({ className }: { className: string }) {
  return <div className={cn('animate-pulse rounded-md bg-gray-200', className)} />
}

export function CategoriesSkeleton() {
  return (
    <div role="status" className="flex flex-col gap-6">
      <span className="sr-only">Carregando categorias…</span>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-2">
          <PulseBlock className="h-8 w-40" />
          <PulseBlock className="h-4 w-72" />
        </div>
        <PulseBlock className="h-12 w-44" />
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {Array.from({ length: SUMMARY_CARD_COUNT }, (_, index) => (
          <PulseBlock
            key={`summary-skeleton-${index}`}
            className="h-24 w-full rounded-xl"
          />
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: CATEGORY_CARD_PLACEHOLDER_COUNT }, (_, index) => (
          <PulseBlock
            key={`category-skeleton-${index}`}
            className="h-44 w-full rounded-xl"
          />
        ))}
      </div>
    </div>
  )
}
