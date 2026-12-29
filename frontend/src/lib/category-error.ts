import {
  getGraphqlErrorMessage,
  GRAPHQL_ERROR_CODE,
  hasGraphqlErrorCode,
  REQUEST_FAILED_MESSAGE,
} from '@/lib/graphql-error'

const CATEGORY_NAME_ALREADY_EXISTS_API_MESSAGE =
  'Category name already exists for this user'
const CATEGORY_HAS_TRANSACTIONS_API_MESSAGE =
  'Cannot delete a category that has transactions'

export const CATEGORY_NAME_ALREADY_EXISTS_MESSAGE =
  'Já existe uma categoria com este nome.'
export const CATEGORY_HAS_TRANSACTIONS_MESSAGE =
  'Não é possível excluir uma categoria com transações vinculadas.'

export function resolveCategoryMutationErrorMessage(error: unknown): string {
  const apiMessage = getGraphqlErrorMessage(error)

  if (apiMessage === CATEGORY_NAME_ALREADY_EXISTS_API_MESSAGE) {
    return CATEGORY_NAME_ALREADY_EXISTS_MESSAGE
  }

  if (apiMessage === CATEGORY_HAS_TRANSACTIONS_API_MESSAGE) {
    return CATEGORY_HAS_TRANSACTIONS_MESSAGE
  }

  if (hasGraphqlErrorCode(error, GRAPHQL_ERROR_CODE.CONFLICT) && apiMessage) {
    return apiMessage
  }

  return REQUEST_FAILED_MESSAGE
}

export function isDuplicateCategoryNameError(error: unknown): boolean {
  return (
    getGraphqlErrorMessage(error) === CATEGORY_NAME_ALREADY_EXISTS_API_MESSAGE ||
    (hasGraphqlErrorCode(error, GRAPHQL_ERROR_CODE.CONFLICT) &&
      getGraphqlErrorMessage(error) === CATEGORY_NAME_ALREADY_EXISTS_MESSAGE)
  )
}
