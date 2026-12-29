import { useQuery } from '@apollo/client/react'
import { Inbox, Plus } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { TransactionDialog } from '@/components/transactions/transaction-dialog'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { Pagination } from '@/components/ui/pagination'
import type { TransactionFields } from '@/graphql/fragments/transaction'
import { LIST_CATEGORIES_QUERY } from '@/graphql/queries/list-categories'
import {
  LIST_TRANSACTIONS_QUERY,
  type ListTransactionsFilters,
  type ListTransactionsQueryVariables,
} from '@/graphql/queries/list-transactions'
import { useDebouncedValue } from '@/hooks/use-debounced-value'
import { parsePeriodFilterValue } from '@/lib/format'
import { DeleteTransactionDialog } from '@/pages/transactions/delete-transaction-dialog'
import {
  ALL_FILTER_VALUE,
  isTransactionTypeFilter,
  TransactionFilters,
  type TransactionFiltersState,
} from '@/pages/transactions/transaction-filters'
import { TransactionsLoadError } from '@/pages/transactions/transactions-load-error'
import { TransactionsSkeleton } from '@/pages/transactions/transactions-skeleton'
import { TransactionsTable } from '@/pages/transactions/transactions-table'

const PAGE_SIZE = 10
const FIRST_PAGE = 1
const SEARCH_DEBOUNCE_MS = 300
const EMPTY_LIST_TITLE = 'Nenhuma transação encontrada'
const EMPTY_LIST_DESCRIPTION =
  'Crie a primeira transação para começar a organizar suas finanças.'
const EMPTY_FILTER_DESCRIPTION =
  'Tente ajustar a busca ou os filtros para encontrar o que procura.'

const DEFAULT_FILTERS: TransactionFiltersState = {
  search: '',
  type: ALL_FILTER_VALUE,
  categoryId: ALL_FILTER_VALUE,
  period: ALL_FILTER_VALUE,
}

function hasActiveFilters(
  filters: TransactionFiltersState,
  debouncedSearch: string,
): boolean {
  return (
    debouncedSearch.trim().length > 0 ||
    filters.type !== ALL_FILTER_VALUE ||
    filters.categoryId !== ALL_FILTER_VALUE ||
    filters.period !== ALL_FILTER_VALUE
  )
}

function buildListFilters(
  filters: TransactionFiltersState,
  debouncedSearch: string,
): ListTransactionsFilters {
  const listFilters: ListTransactionsFilters = {}
  const normalizedSearch = debouncedSearch.trim()

  if (normalizedSearch) {
    listFilters.search = normalizedSearch
  }

  if (isTransactionTypeFilter(filters.type)) {
    listFilters.type = filters.type
  }

  if (filters.categoryId !== ALL_FILTER_VALUE) {
    listFilters.categoryId = filters.categoryId
  }

  const period = parsePeriodFilterValue(filters.period)

  if (filters.period !== ALL_FILTER_VALUE && period) {
    listFilters.period = period
  }

  return listFilters
}

function formatResultsRange(
  currentPage: number,
  total: number,
): string {
  if (total === 0) {
    return '0 resultados'
  }

  const start = (currentPage - FIRST_PAGE) * PAGE_SIZE + FIRST_PAGE
  const end = Math.min(currentPage * PAGE_SIZE, total)

  const resultsLabel = total === 1 ? '1 resultado' : `${total} resultados`

  return `${start} a ${end} | ${resultsLabel}`
}

export function TransactionsPage() {
  const [filters, setFilters] = useState<TransactionFiltersState>(DEFAULT_FILTERS)
  const [currentPage, setCurrentPage] = useState(FIRST_PAGE)
  const [isRetrying, setIsRetrying] = useState(false)
  const [isTransactionDialogOpen, setIsTransactionDialogOpen] = useState(false)
  const [editingTransaction, setEditingTransaction] =
    useState<TransactionFields | null>(null)
  const [transactionToDelete, setTransactionToDelete] =
    useState<TransactionFields | null>(null)
  const debouncedSearch = useDebouncedValue(filters.search, SEARCH_DEBOUNCE_MS)

  const listVariables = useMemo<ListTransactionsQueryVariables>(
    () => ({
      filters: buildListFilters(filters, debouncedSearch),
      limit: PAGE_SIZE,
      offset: (currentPage - FIRST_PAGE) * PAGE_SIZE,
    }),
    [filters, debouncedSearch, currentPage],
  )

  const {
    data: transactionsData,
    loading: isLoadingTransactions,
    error: transactionsError,
    refetch: refetchTransactions,
  } = useQuery(LIST_TRANSACTIONS_QUERY, { variables: listVariables })
  const {
    data: categoriesData,
    loading: isLoadingCategories,
    error: categoriesError,
    refetch: refetchCategories,
  } = useQuery(LIST_CATEGORIES_QUERY)

  const transactions = transactionsData?.listTransactions.items ?? []
  const totalTransactions = transactionsData?.listTransactions.total ?? 0
  const totalPages = Math.max(
    FIRST_PAGE,
    Math.ceil(totalTransactions / PAGE_SIZE),
  )
  const categories = categoriesData?.listCategories ?? []
  const isInitialLoading =
    (isLoadingTransactions || isLoadingCategories || isRetrying) &&
    !transactionsData
  const hasLoadError =
    ((transactionsError && !transactionsData) ||
      (categoriesError && !categoriesData)) ??
    false
  const isFilteredEmpty =
    transactions.length === 0 && hasActiveFilters(filters, debouncedSearch)

  useEffect(() => {
    setCurrentPage(FIRST_PAGE)
  }, [debouncedSearch, filters.type, filters.categoryId, filters.period])

  useEffect(() => {
    if (!transactionsData) {
      return
    }

    if (currentPage > totalPages) {
      setCurrentPage(totalPages)
    }
  }, [currentPage, totalPages, transactionsData])

  function openCreateDialog() {
    setEditingTransaction(null)
    setIsTransactionDialogOpen(true)
  }

  function openEditDialog(transaction: TransactionFields) {
    setEditingTransaction(transaction)
    setIsTransactionDialogOpen(true)
  }

  function handleTransactionDialogChange(open: boolean) {
    setIsTransactionDialogOpen(open)

    if (!open) {
      setEditingTransaction(null)
    }
  }

  function handleDeletedTransaction() {
    const remainingTotal = Math.max(totalTransactions - 1, 0)
    const lastPage = Math.max(
      FIRST_PAGE,
      Math.ceil(remainingTotal / PAGE_SIZE),
    )

    if (currentPage > lastPage) {
      setCurrentPage(lastPage)
    }
  }

  async function retryTransactions() {
    setIsRetrying(true)

    try {
      await Promise.all([refetchTransactions(), refetchCategories()])
    } finally {
      setIsRetrying(false)
    }
  }

  if (isInitialLoading) {
    return <TransactionsSkeleton />
  }

  if (hasLoadError) {
    return <TransactionsLoadError onRetry={() => void retryTransactions()} />
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold text-gray-800">Transações</h1>
          <p className="text-sm text-gray-600">
            Gerencie todas as suas transações financeiras
          </p>
        </div>
        <Button onClick={openCreateDialog}>
          <Plus aria-hidden="true" />
          Nova transação
        </Button>
      </div>

      <TransactionFilters
        filters={filters}
        categories={categories}
        onFiltersChange={setFilters}
      />

      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        {isLoadingTransactions && transactions.length === 0 ? (
          <div role="status" className="px-6 py-12 text-center text-sm text-gray-500">
            Carregando transações…
          </div>
        ) : transactions.length > 0 ? (
          <>
            <TransactionsTable
              transactions={transactions}
              onEdit={openEditDialog}
              onDelete={setTransactionToDelete}
            />
            <footer className="flex flex-col gap-4 border-t border-gray-200 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <p className="text-sm text-gray-500">
                {formatResultsRange(currentPage, totalTransactions)}
              </p>
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
              />
            </footer>
          </>
        ) : (
          <EmptyState
            icon={Inbox}
            title={EMPTY_LIST_TITLE}
            description={
              isFilteredEmpty ? EMPTY_FILTER_DESCRIPTION : EMPTY_LIST_DESCRIPTION
            }
            action={
              isFilteredEmpty ? undefined : (
                <Button size="sm" onClick={openCreateDialog}>
                  <Plus aria-hidden="true" />
                  Nova transação
                </Button>
              )
            }
          />
        )}
      </section>

      <TransactionDialog
        open={isTransactionDialogOpen}
        onOpenChange={handleTransactionDialogChange}
        transaction={editingTransaction}
      />
      <DeleteTransactionDialog
        transaction={transactionToDelete}
        onOpenChange={(open) => {
          if (!open) {
            setTransactionToDelete(null)
          }
        }}
        onDeleted={handleDeletedTransaction}
      />
    </div>
  )
}
