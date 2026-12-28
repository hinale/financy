import { CircleArrowDown, CircleArrowUp, Wallet } from 'lucide-react'
import { cn } from '@/lib/cn'
import { formatCurrencyFromCents } from '@/lib/format'

type SummaryCardsProps = {
  balance: number
  monthIncome: number
  monthExpense: number
}

type SummaryCardProps = {
  label: string
  amountInCents: number
  icon: typeof Wallet
  iconClassName: string
}

function SummaryCard({
  label,
  amountInCents,
  icon: Icon,
  iconClassName,
}: SummaryCardProps) {
  return (
    <article className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-6">
      <div className="flex items-center gap-2">
        <Icon aria-hidden="true" className={cn('size-4', iconClassName)} />
        <h2 className="text-xs font-medium tracking-wide text-gray-500 uppercase">
          {label}
        </h2>
      </div>
      <p className="text-2xl font-bold text-gray-800">
        {formatCurrencyFromCents(amountInCents)}
      </p>
    </article>
  )
}

export function SummaryCards({
  balance,
  monthIncome,
  monthExpense,
}: SummaryCardsProps) {
  return (
    <section aria-label="Resumo financeiro" className="grid gap-4 md:grid-cols-3">
      <SummaryCard
        label="Saldo total"
        amountInCents={balance}
        icon={Wallet}
        iconClassName="text-purple-base"
      />
      <SummaryCard
        label="Receitas do mês"
        amountInCents={monthIncome}
        icon={CircleArrowUp}
        iconClassName="text-success"
      />
      <SummaryCard
        label="Despesas do mês"
        amountInCents={monthExpense}
        icon={CircleArrowDown}
        iconClassName="text-danger"
      />
    </section>
  )
}
