import { useQuery } from '@apollo/client/react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { DASHBOARD_QUERY } from '@/graphql/queries/dashboard'
import { CategorySummaryList } from '@/pages/dashboard/category-summary'
import { DashboardSkeleton } from '@/pages/dashboard/dashboard-skeleton'
import { FirstAccessEmptyState } from '@/pages/dashboard/first-access-empty-state'
import { NewTransactionDialog } from '@/pages/dashboard/new-transaction-dialog'
import { RecentTransactions } from '@/pages/dashboard/recent-transactions'
import { SummaryCards } from '@/pages/dashboard/summary-cards'

const DASHBOARD_LOAD_ERROR_MESSAGE =
  'Não foi possível carregar o dashboard. Tente novamente.'

export function DashboardPage() {
  const [isNewTransactionDialogOpen, setIsNewTransactionDialogOpen] =
    useState(false)
  const { data, loading, error, refetch } = useQuery(DASHBOARD_QUERY)

  function openNewTransactionDialog() {
    setIsNewTransactionDialogOpen(true)
  }

  if (error && !data) {
    return (
      <section className="flex flex-col items-center gap-4 rounded-xl border border-gray-200 bg-white px-6 py-12 text-center">
        <p role="alert" className="text-sm font-medium text-danger">
          {DASHBOARD_LOAD_ERROR_MESSAGE}
        </p>
        <Button onClick={() => void refetch()}>Tentar de novo</Button>
      </section>
    )
  }

  if (loading && !data) {
    return <DashboardSkeleton />
  }

  const dashboard = data?.dashboard

  if (!dashboard) {
    return (
      <section className="flex flex-col items-center gap-4 rounded-xl border border-gray-200 bg-white px-6 py-12 text-center">
        <p role="alert" className="text-sm font-medium text-danger">
          {DASHBOARD_LOAD_ERROR_MESSAGE}
        </p>
        <Button onClick={() => void refetch()}>Tentar de novo</Button>
      </section>
    )
  }

  const hasDashboardData =
    dashboard.recentTransactions.length > 0 ||
    dashboard.categorySummaries.length > 0

  return (
    <div className="flex flex-col gap-6">
      <SummaryCards
        balance={dashboard.balance}
        monthIncome={dashboard.monthIncome}
        monthExpense={dashboard.monthExpense}
      />

      {hasDashboardData ? (
        <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <RecentTransactions
            transactions={dashboard.recentTransactions}
            onCreateTransaction={openNewTransactionDialog}
          />
          <CategorySummaryList categorySummaries={dashboard.categorySummaries} />
        </div>
      ) : (
        <FirstAccessEmptyState onCreateTransaction={openNewTransactionDialog} />
      )}

      <NewTransactionDialog
        open={isNewTransactionDialogOpen}
        onOpenChange={setIsNewTransactionDialogOpen}
      />
    </div>
  )
}
