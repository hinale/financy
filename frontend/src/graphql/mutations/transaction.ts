import { gql, type TypedDocumentNode } from '@apollo/client'
import {
  TRANSACTION_FIELDS,
  type TransactionFields,
  type TransactionTypeValue,
} from '@/graphql/fragments/transaction'

export type CreateTransactionInput = {
  description: string
  amount: number
  type: TransactionTypeValue
  date: string
  categoryId: string
}

export type UpdateTransactionInput = {
  description?: string
  amount?: number
  type?: TransactionTypeValue
  date?: string
  categoryId?: string
}

export type CreateTransactionMutationData = {
  createTransaction: TransactionFields
}

export type UpdateTransactionMutationData = {
  updateTransaction: TransactionFields
}

export type DeleteTransactionMutationData = {
  deleteTransaction: boolean
}

export const CREATE_TRANSACTION_MUTATION: TypedDocumentNode<
  CreateTransactionMutationData,
  { data: CreateTransactionInput }
> = gql`
  ${TRANSACTION_FIELDS}
  mutation CreateTransaction($data: CreateTransactionInput!) {
    createTransaction(data: $data) {
      ...TransactionFields
    }
  }
`

export const UPDATE_TRANSACTION_MUTATION: TypedDocumentNode<
  UpdateTransactionMutationData,
  { id: string; data: UpdateTransactionInput }
> = gql`
  ${TRANSACTION_FIELDS}
  mutation UpdateTransaction($id: String!, $data: UpdateTransactionInput!) {
    updateTransaction(id: $id, data: $data) {
      ...TransactionFields
    }
  }
`

export const DELETE_TRANSACTION_MUTATION: TypedDocumentNode<
  DeleteTransactionMutationData,
  { id: string }
> = gql`
  mutation DeleteTransaction($id: String!) {
    deleteTransaction(id: $id)
  }
`
