import { cn } from '@/lib/cn'

const FILTER_PLACEHOLDER_COUNT = 4
const ROW_PLACEHOLDER_COUNT = 6

function PulseBlock({ className }: { className: string }) {
  return <div className={cn('animate-pulse rounded-md bg-gray-200', className)} />
}

export function TransactionsSkeleton() {
  return (
    <div role="status" className="flex flex-col gap-6">
      <span className="sr-only">Carregando transações…</span>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-2">
          <PulseBlock className="h-8 w-40" />
          <PulseBlock className="h-4 w-72" />
        </div>
        <PulseBlock className="h-12 w-44" />
      </div>
      <div className="grid gap-4 rounded-xl border border-gray-200 bg-white p-6 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: FILTER_PLACEHOLDER_COUNT }, (_, index) => (
          <PulseBlock key={`filter-skeleton-${index}`} className="h-12 w-full" />
        ))}
      </div>
      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <div className="flex flex-col gap-4">
          {Array.from({ length: ROW_PLACEHOLDER_COUNT }, (_, index) => (
            <PulseBlock key={`row-skeleton-${index}`} className="h-12 w-full" />
          ))}
        </div>
      </div>
    </div>
  )
}
