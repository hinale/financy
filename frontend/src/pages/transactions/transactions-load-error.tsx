import { Button } from '@/components/ui/button'

const TRANSACTIONS_LOAD_ERROR_MESSAGE =
  'Não foi possível carregar as transações. Tente novamente.'

type TransactionsLoadErrorProps = {
  onRetry: () => void
}

export function TransactionsLoadError({ onRetry }: TransactionsLoadErrorProps) {
  return (
    <section className="flex flex-col items-center gap-4 rounded-xl border border-gray-200 bg-white px-6 py-12 text-center">
      <p role="alert" className="text-sm font-medium text-danger">
        {TRANSACTIONS_LOAD_ERROR_MESSAGE}
      </p>
      <Button onClick={onRetry}>Tentar de novo</Button>
    </section>
  )
}
