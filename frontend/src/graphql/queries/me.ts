import { gql, type TypedDocumentNode } from '@apollo/client'
import { USER_FIELDS, type UserFields } from '@/graphql/fragments/user'

export type MeQueryData = {
  me: UserFields
}

export const ME_QUERY: TypedDocumentNode<MeQueryData> = gql`
  ${USER_FIELDS}
  query Me {
    me {
      ...UserFields
    }
  }
`
