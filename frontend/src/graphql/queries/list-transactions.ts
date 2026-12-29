import { gql, type TypedDocumentNode } from '@apollo/client'
import {
  TRANSACTION_FIELDS,
  type TransactionFields,
  type TransactionTypeValue,
} from '@/graphql/fragments/transaction'

export type TransactionPeriodFilter = {
  month?: number
  year?: number
}

export type ListTransactionsFilters = {
  search?: string
  type?: TransactionTypeValue
  categoryId?: string
  period?: TransactionPeriodFilter
}

export type ListTransactionsQueryVariables = {
  filters?: ListTransactionsFilters
  limit?: number
  offset?: number
}

export type ListTransactionsQueryData = {
  listTransactions: {
    items: TransactionFields[]
    total: number
  }
}

export const LIST_TRANSACTIONS_QUERY: TypedDocumentNode<
  ListTransactionsQueryData,
  ListTransactionsQueryVariables
> = gql`
  ${TRANSACTION_FIELDS}
  query ListTransactions(
    $filters: ListTransactionsFilters
    $limit: Int
    $offset: Int
  ) {
    listTransactions(filters: $filters, limit: $limit, offset: $offset) {
      total
      items {
        ...TransactionFields
      }
    }
  }
`
