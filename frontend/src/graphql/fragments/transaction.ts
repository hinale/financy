import { gql } from '@apollo/client'
import {
  CATEGORY_FIELDS,
  type CategoryFields,
} from '@/graphql/fragments/category'

export type TransactionTypeValue = 'INCOME' | 'EXPENSE'

export type TransactionFields = {
  id: string
  description: string
  amount: number
  type: TransactionTypeValue
  date: string
  category: CategoryFields
}

export const TRANSACTION_FIELDS = gql`
  ${CATEGORY_FIELDS}
  fragment TransactionFields on TransactionModel {
    id
    description
    amount
    type
    date
    category {
      ...CategoryFields
    }
  }
`
