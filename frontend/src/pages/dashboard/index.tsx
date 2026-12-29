import { useQuery } from '@apollo/client/react'
import { useState } from 'react'
import { DASHBOARD_QUERY } from '@/graphql/queries/dashboard'
import { CategorySummaryList } from '@/pages/dashboard/category-summary'
import { DashboardLoadError } from '@/pages/dashboard/dashboard-load-error'
import { DashboardSkeleton } from '@/pages/dashboard/dashboard-skeleton'
import { FirstAccessEmptyState } from '@/pages/dashboard/first-access-empty-state'
import { NewTransactionDialog } from '@/pages/dashboard/new-transaction-dialog'
import { RecentTransactions } from '@/pages/dashboard/recent-transactions'
import { SummaryCards } from '@/pages/dashboard/summary-cards'

export function DashboardPage() {
  const [isNewTransactionDialogOpen, setIsNewTransactionDialogOpen] =
    useState(false)
  const [isRetrying, setIsRetrying] = useState(false)
  const { data, loading, error, refetch } = useQuery(DASHBOARD_QUERY)

  function openNewTransactionDialog() {
    setIsNewTransactionDialogOpen(true)
  }

  async function retryDashboard() {
    setIsRetrying(true)

    try {
      await refetch()
    } finally {
      setIsRetrying(false)
    }
  }

  if ((loading || isRetrying) && !data) {
    return <DashboardSkeleton />
  }

  const dashboard = data?.dashboard

  if ((error && !data) || !dashboard) {
    return <DashboardLoadError onRetry={() => void retryDashboard()} />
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
