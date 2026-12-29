import { Plus, Tags, Wallet } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button, buttonVariants } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { cn } from '@/lib/cn'
import { ROUTE_PATH } from '@/routes/paths'

type FirstAccessEmptyStateProps = {
  onCreateTransaction: () => void
}

export function FirstAccessEmptyState({
  onCreateTransaction,
}: FirstAccessEmptyStateProps) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white">
      <EmptyState
        icon={Wallet}
        title="Comece a organizar suas finanças"
        description="Crie uma categoria e registre a primeira transação para ver o resumo do dashboard."
        action={
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              to={ROUTE_PATH.CATEGORIES}
              className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}
            >
              <Tags aria-hidden="true" />
              Criar categoria
            </Link>
            <Button size="sm" onClick={onCreateTransaction}>
              <Plus aria-hidden="true" />
              Nova transação
            </Button>
          </div>
        }
      />
    </div>
  )
}
