import { gql, type TypedDocumentNode } from '@apollo/client'
import { USER_FIELDS, type UserFields } from '@/graphql/fragments/user'

type AuthPayload = {
  token: string
  user: UserFields
}

export type LoginInput = {
  email: string
  password: string
}

export type RegisterInput = {
  name: string
  email: string
  password: string
}

export type LoginMutationData = {
  login: AuthPayload
}

export type RegisterMutationData = {
  register: AuthPayload
}

export const LOGIN_MUTATION: TypedDocumentNode<
  LoginMutationData,
  { data: LoginInput }
> = gql`
  ${USER_FIELDS}
  mutation Login($data: LoginInput!) {
    login(data: $data) {
      token
      user {
        ...UserFields
      }
    }
  }
`

export const REGISTER_MUTATION: TypedDocumentNode<
  RegisterMutationData,
  { data: RegisterInput }
> = gql`
  ${USER_FIELDS}
  mutation Register($data: RegisterInput!) {
    register(data: $data) {
      token
      user {
        ...UserFields
      }
    }
  }
`
