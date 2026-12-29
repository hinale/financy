import { Button } from '@/components/ui/button'

const CATEGORIES_LOAD_ERROR_MESSAGE =
  'Não foi possível carregar as categorias. Tente novamente.'

type CategoriesLoadErrorProps = {
  onRetry: () => void
}

export function CategoriesLoadError({ onRetry }: CategoriesLoadErrorProps) {
  return (
    <section className="flex flex-col items-center gap-4 rounded-xl border border-gray-200 bg-white px-6 py-12 text-center">
      <p role="alert" className="text-sm font-medium text-danger">
        {CATEGORIES_LOAD_ERROR_MESSAGE}
      </p>
      <Button onClick={onRetry}>Tentar de novo</Button>
    </section>
  )
}
