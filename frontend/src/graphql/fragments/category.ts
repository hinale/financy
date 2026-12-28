import { gql } from '@apollo/client'

export type CategoryFields = {
  id: string
  name: string
  description: string | null
  icon: string
  color: string
  itemsCount: number
}

export const CATEGORY_FIELDS = gql`
  fragment CategoryFields on CategoryModel {
    id
    name
    description
    icon
    color
    itemsCount
  }
`
