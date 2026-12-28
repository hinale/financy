import { cn } from '@/lib/cn'

const SUMMARY_CARD_COUNT = 3
const RECENT_TRANSACTION_PLACEHOLDER_COUNT = 5
const CATEGORY_PLACEHOLDER_COUNT = 5

function PulseBlock({ className }: { className: string }) {
  return <div className={cn('animate-pulse rounded-md bg-gray-200', className)} />
}

export function DashboardSkeleton() {
  return (
    <div role="status" className="flex flex-col gap-6">
      <span className="sr-only">Carregando dashboard…</span>
      <div className="grid gap-4 md:grid-cols-3">
        {Array.from({ length: SUMMARY_CARD_COUNT }, (_, index) => (
          <div
            key={`summary-skeleton-${index}`}
            className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-6"
          >
            <PulseBlock className="h-4 w-32" />
            <PulseBlock className="h-8 w-40" />
          </div>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <PulseBlock className="mb-6 h-4 w-40" />
          <div className="flex flex-col gap-4">
            {Array.from({ length: RECENT_TRANSACTION_PLACEHOLDER_COUNT }, (_, index) => (
              <PulseBlock key={`transaction-skeleton-${index}`} className="h-12 w-full" />
            ))}
          </div>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <PulseBlock className="mb-6 h-4 w-28" />
          <div className="flex flex-col gap-4">
            {Array.from({ length: CATEGORY_PLACEHOLDER_COUNT }, (_, index) => (
              <PulseBlock key={`category-skeleton-${index}`} className="h-8 w-full" />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
