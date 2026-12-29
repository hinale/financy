import {
  ChevronRight,
  CircleArrowDown,
  CircleArrowUp,
  Inbox,
  Plus,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { CategoryIcon } from '@/components/ui/category-icon'
import { EmptyState } from '@/components/ui/empty-state'
import { Tag } from '@/components/ui/tag'
import type { TransactionFields } from '@/graphql/fragments/transaction'
import { cn } from '@/lib/cn'
import {
  formatShortDate,
  formatSignedCurrencyFromCents,
} from '@/lib/format'
import { ROUTE_PATH } from '@/routes/paths'

const INCOME_AMOUNT_CLASS_NAME = 'text-success'
const EXPENSE_AMOUNT_CLASS_NAME = 'text-gray-800'

type RecentTransactionsProps = {
  transactions: readonly TransactionFields[]
  onCreateTransaction: () => void
}

type TransactionRowProps = {
  transaction: TransactionFields
}

function TransactionRow({ transaction }: TransactionRowProps) {
  const isIncome = transaction.type === 'INCOME'
  const TypeIcon = isIncome ? CircleArrowUp : CircleArrowDown
  const amountClassName = isIncome
    ? INCOME_AMOUNT_CLASS_NAME
    : EXPENSE_AMOUNT_CLASS_NAME
  const typeIconClassName = isIncome ? 'text-success' : 'text-danger'

  return (
    <li className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:gap-4 sm:px-6">
      <div className="flex min-w-0 items-center gap-3 sm:flex-1 sm:gap-4">
        <CategoryIcon
          icon={transaction.category.icon}
          color={transaction.category.color}
        />
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-gray-800">
            {transaction.description}
          </p>
          <p className="text-xs text-gray-500">{formatShortDate(transaction.date)}</p>
        </div>
      </div>
      <div className="flex items-center justify-between gap-3 sm:justify-end">
        <Tag color={transaction.category.color}>{transaction.category.name}</Tag>
        <div className="flex items-center gap-2">
          <span className={cn('text-sm font-semibold whitespace-nowrap', amountClassName)}>
            {formatSignedCurrencyFromCents(transaction.amount, transaction.type)}
          </span>
          <TypeIcon aria-hidden="true" className={cn('size-4', typeIconClassName)} />
        </div>
      </div>
    </li>
  )
}

export function RecentTransactions({
  transactions,
  onCreateTransaction,
}: RecentTransactionsProps) {
  const hasTransactions = transactions.length > 0

  return (
    <section
      aria-labelledby="recent-transactions-title"
      className="flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white"
    >
      <header className="flex items-center justify-between gap-4 border-b border-gray-200 px-4 py-4 sm:px-6">
        <h2
          id="recent-transactions-title"
          className="text-xs font-medium tracking-wide text-gray-500 uppercase"
        >
          Transações recentes
        </h2>
        <Link
          to={ROUTE_PATH.TRANSACTIONS}
          className="inline-flex items-center gap-1 text-sm font-medium text-brand-base hover:underline"
        >
          Ver todas
          <ChevronRight aria-hidden="true" className="size-4" />
        </Link>
      </header>

      {hasTransactions ? (
        <ul className="divide-y divide-gray-200">
          {transactions.map((transaction) => (
            <TransactionRow key={transaction.id} transaction={transaction} />
          ))}
        </ul>
      ) : (
        <EmptyState
          icon={Inbox}
          title="Nenhuma transação ainda"
          description="Crie a primeira transação para acompanhar suas finanças."
          action={
            <Button size="sm" onClick={onCreateTransaction}>
              <Plus aria-hidden="true" />
              Nova transação
            </Button>
          }
        />
      )}

      <footer className="border-t border-gray-200 px-4 py-4 sm:px-6">
        <Button
          variant="link"
          size="sm"
          className="mx-auto flex"
          onClick={onCreateTransaction}
        >
          <Plus aria-hidden="true" />
          Nova transação
        </Button>
      </footer>
    </section>
  )
}
