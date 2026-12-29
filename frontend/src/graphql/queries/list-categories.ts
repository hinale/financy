import { gql, type TypedDocumentNode } from '@apollo/client'
import {
  CATEGORY_FIELDS,
  type CategoryFields,
} from '@/graphql/fragments/category'

export type ListCategoriesQueryData = {
  listCategories: CategoryFields[]
}

export const LIST_CATEGORIES_QUERY: TypedDocumentNode<ListCategoriesQueryData> = gql`
  ${CATEGORY_FIELDS}
  query ListCategories {
    listCategories {
      ...CategoryFields
    }
  }
`
