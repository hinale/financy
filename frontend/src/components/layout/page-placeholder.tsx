import { Construction } from 'lucide-react'
import { EmptyState } from '@/components/ui/empty-state'

type PagePlaceholderProps = {
  title: string
}

export function PagePlaceholder({ title }: PagePlaceholderProps) {
  return (
    <section className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold text-gray-800">{title}</h1>
      <div className="rounded-xl border border-gray-200 bg-white">
        <EmptyState
          icon={Construction}
          title="Página em construção"
          description="Esta tela será implementada nas próximas fases."
        />
      </div>
    </section>
  )
}
