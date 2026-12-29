import type { ApolloClient } from '@apollo/client'
import { DASHBOARD_QUERY } from '@/graphql/queries/dashboard'
import { LIST_CATEGORIES_QUERY } from '@/graphql/queries/list-categories'

export const FINANCE_QUERY_NAMES = [
  'ListTransactions',
  'Dashboard',
  'ListCategories',
] as const

export async function refreshFinanceQueries(
  apolloClient: ApolloClient,
): Promise<void> {
  apolloClient.cache.evict({ fieldName: 'listTransactions' })
  apolloClient.cache.gc()

  await apolloClient.refetchQueries({
    include: [...FINANCE_QUERY_NAMES],
  })

  await Promise.all([
    apolloClient.query({
      query: DASHBOARD_QUERY,
      fetchPolicy: 'network-only',
    }),
    apolloClient.query({
      query: LIST_CATEGORIES_QUERY,
      fetchPolicy: 'network-only',
    }),
  ])
}
