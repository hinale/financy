import { Pencil, Trash2 } from 'lucide-react'
import { IconButton } from '@/components/ui/button'
import { CategoryIcon } from '@/components/ui/category-icon'
import { Tag } from '@/components/ui/tag'
import { TransactionTypeLabel } from '@/components/ui/transaction-type-label'
import type { TransactionFields } from '@/graphql/fragments/transaction'
import { cn } from '@/lib/cn'
import {
  formatShortDate,
  formatSignedCurrencyFromCents,
} from '@/lib/format'

const INCOME_AMOUNT_CLASS_NAME = 'text-success'
const EXPENSE_AMOUNT_CLASS_NAME = 'text-gray-800'
const TABLE_MIN_WIDTH_CLASS_NAME = 'min-w-[720px]'

type TransactionsTableProps = {
  transactions: readonly TransactionFields[]
  onEdit: (transaction: TransactionFields) => void
  onDelete: (transaction: TransactionFields) => void
}

type TransactionActionsProps = {
  transaction: TransactionFields
  onEdit: (transaction: TransactionFields) => void
  onDelete: (transaction: TransactionFields) => void
}

function TransactionActions({
  transaction,
  onEdit,
  onDelete,
}: TransactionActionsProps) {
  return (
    <div className="flex items-center justify-end gap-2">
      <IconButton
        label={`Editar ${transaction.description}`}
        onClick={() => onEdit(transaction)}
      >
        <Pencil aria-hidden="true" />
      </IconButton>
      <IconButton
        label={`Excluir ${transaction.description}`}
        tone="danger"
        onClick={() => onDelete(transaction)}
      >
        <Trash2 aria-hidden="true" />
      </IconButton>
    </div>
  )
}

function TransactionAmount({ transaction }: { transaction: TransactionFields }) {
  const amountClassName =
    transaction.type === 'INCOME'
      ? INCOME_AMOUNT_CLASS_NAME
      : EXPENSE_AMOUNT_CLASS_NAME

  return (
    <span className={cn('text-sm font-semibold whitespace-nowrap', amountClassName)}>
      {formatSignedCurrencyFromCents(transaction.amount, transaction.type)}
    </span>
  )
}

export function TransactionsTable({
  transactions,
  onEdit,
  onDelete,
}: TransactionsTableProps) {
  return (
    <div className="overflow-x-auto">
      <table
        className={cn(
          'hidden w-full border-collapse md:table',
          TABLE_MIN_WIDTH_CLASS_NAME,
        )}
      >
        <thead>
          <tr className="border-b border-gray-200 text-left text-xs font-medium tracking-wide text-gray-500 uppercase">
            <th className="px-6 py-4 font-medium">Descrição</th>
            <th className="px-4 py-4 font-medium">Data</th>
            <th className="px-4 py-4 font-medium">Categoria</th>
            <th className="px-4 py-4 font-medium">Tipo</th>
            <th className="px-4 py-4 text-right font-medium">Valor</th>
            <th className="px-6 py-4 text-right font-medium">Ações</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((transaction) => (
            <tr key={transaction.id} className="border-b border-gray-200 last:border-b-0">
              <td className="px-6 py-4">
                <div className="flex min-w-0 items-center gap-3">
                  <CategoryIcon
                    icon={transaction.category.icon}
                    color={transaction.category.color}
                  />
                  <span className="truncate text-sm font-medium text-gray-800">
                    {transaction.description}
                  </span>
                </div>
              </td>
              <td className="px-4 py-4 text-sm whitespace-nowrap text-gray-600">
                {formatShortDate(transaction.date)}
              </td>
              <td className="px-4 py-4">
                <Tag color={transaction.category.color}>
                  {transaction.category.name}
                </Tag>
              </td>
              <td className="px-4 py-4">
                <TransactionTypeLabel type={transaction.type} />
              </td>
              <td className="px-4 py-4 text-right">
                <TransactionAmount transaction={transaction} />
              </td>
              <td className="px-6 py-4">
                <TransactionActions
                  transaction={transaction}
                  onEdit={onEdit}
                  onDelete={onDelete}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <ul className="divide-y divide-gray-200 md:hidden">
        {transactions.map((transaction) => (
          <li key={transaction.id} className="flex flex-col gap-3 px-4 py-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <CategoryIcon
                  icon={transaction.category.icon}
                  color={transaction.category.color}
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-gray-800">
                    {transaction.description}
                  </p>
                  <p className="text-xs text-gray-500">
                    {formatShortDate(transaction.date)}
                  </p>
                </div>
              </div>
              <TransactionActions
                transaction={transaction}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            </div>
            <div className="flex items-center justify-between gap-3">
              <Tag color={transaction.category.color}>
                {transaction.category.name}
              </Tag>
              <div className="flex items-center gap-2">
                <TransactionTypeLabel type={transaction.type} />
                <TransactionAmount transaction={transaction} />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
