import { gql, type TypedDocumentNode } from '@apollo/client'
import {
  CATEGORY_FIELDS,
  type CategoryFields,
} from '@/graphql/fragments/category'

export type CreateCategoryInput = {
  name: string
  description?: string | null
  icon: string
  color: string
}

export type UpdateCategoryInput = {
  name?: string
  description?: string | null
  icon?: string
  color?: string
}

export type CreateCategoryMutationData = {
  createCategory: CategoryFields
}

export type UpdateCategoryMutationData = {
  updateCategory: CategoryFields
}

export type DeleteCategoryMutationData = {
  deleteCategory: boolean
}

export const CREATE_CATEGORY_MUTATION: TypedDocumentNode<
  CreateCategoryMutationData,
  { data: CreateCategoryInput }
> = gql`
  ${CATEGORY_FIELDS}
  mutation CreateCategory($data: CreateCategoryInput!) {
    createCategory(data: $data) {
      ...CategoryFields
    }
  }
`

export const UPDATE_CATEGORY_MUTATION: TypedDocumentNode<
  UpdateCategoryMutationData,
  { id: string; data: UpdateCategoryInput }
> = gql`
  ${CATEGORY_FIELDS}
  mutation UpdateCategory($id: String!, $data: UpdateCategoryInput!) {
    updateCategory(id: $id, data: $data) {
      ...CategoryFields
    }
  }
`

export const DELETE_CATEGORY_MUTATION: TypedDocumentNode<
  DeleteCategoryMutationData,
  { id: string }
> = gql`
  mutation DeleteCategory($id: String!) {
    deleteCategory(id: $id)
  }
`
