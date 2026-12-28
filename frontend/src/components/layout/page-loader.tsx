import { LoaderCircle } from 'lucide-react'

export function PageLoader() {
  return (
    <div role="status" className="flex justify-center py-24 text-brand-base">
      <LoaderCircle aria-hidden="true" className="size-6 animate-spin" />
      <span className="sr-only">Carregando…</span>
    </div>
  )
}
