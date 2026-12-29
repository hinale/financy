import { CombinedGraphQLErrors } from '@apollo/client'

export const GRAPHQL_ERROR_CODE = {
  UNAUTHENTICATED: 'UNAUTHENTICATED',
  BAD_USER_INPUT: 'BAD_USER_INPUT',
  NOT_FOUND: 'NOT_FOUND',
  CONFLICT: 'CONFLICT',
} as const

export const REQUEST_FAILED_MESSAGE = 'Não foi possível concluir a ação. Tente novamente.'

export type GraphqlErrorCode = (typeof GRAPHQL_ERROR_CODE)[keyof typeof GRAPHQL_ERROR_CODE]

export function hasGraphqlErrorCode(error: unknown, code: GraphqlErrorCode): boolean {
  if (!CombinedGraphQLErrors.is(error)) {
    return false
  }

  return error.errors.some((graphqlError) => graphqlError.extensions?.code === code)
}

export function getGraphqlErrorMessage(error: unknown): string | undefined {
  if (!CombinedGraphQLErrors.is(error)) {
    return undefined
  }

  const [firstError] = error.errors

  if (!firstError?.message) {
    return undefined
  }

  return firstError.message
}
