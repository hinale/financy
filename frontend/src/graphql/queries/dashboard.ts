import { gql, type TypedDocumentNode } from '@apollo/client'
import {
  CATEGORY_FIELDS,
  type CategoryFields,
} from '@/graphql/fragments/category'
import {
  TRANSACTION_FIELDS,
  type TransactionFields,
} from '@/graphql/fragments/transaction'

export type CategorySummaryFields = {
  itemsCount: number
  total: number
  category: CategoryFields
}

export type DashboardSummaryFields = {
  balance: number
  monthIncome: number
  monthExpense: number
  recentTransactions: TransactionFields[]
  categorySummaries: CategorySummaryFields[]
}

export type DashboardQueryData = {
  dashboard: DashboardSummaryFields
}

export const DASHBOARD_QUERY: TypedDocumentNode<DashboardQueryData> = gql`
  ${TRANSACTION_FIELDS}
  ${CATEGORY_FIELDS}
  query Dashboard {
    dashboard {
      balance
      monthIncome
      monthExpense
      recentTransactions {
        ...TransactionFields
      }
      categorySummaries {
        itemsCount
        total
        category {
          ...CategoryFields
        }
      }
    }
  }
`
