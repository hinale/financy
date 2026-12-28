import { gql } from '@apollo/client'

export type UserFields = {
  id: string
  name: string
  email: string
}

export const USER_FIELDS = gql`
  fragment UserFields on UserModel {
    id
    name
    email
  }
`
