import { Button } from '@/components/ui/button'

const DASHBOARD_LOAD_ERROR_MESSAGE =
  'Não foi possível carregar o dashboard. Tente novamente.'

type DashboardLoadErrorProps = {
  onRetry: () => void
}

export function DashboardLoadError({ onRetry }: DashboardLoadErrorProps) {
  return (
    <section className="flex flex-col items-center gap-4 rounded-xl border border-gray-200 bg-white px-6 py-12 text-center">
      <p role="alert" className="text-sm font-medium text-danger">
        {DASHBOARD_LOAD_ERROR_MESSAGE}
      </p>
      <Button onClick={onRetry}>Tentar de novo</Button>
    </section>
  )
}
