import type { MiddlewareFn } from 'type-graphql'
import { UnauthenticatedError } from '../../errors/unauthenticated.error.js'
import type { GraphqlContext } from '../context/index.js'

export const IsAuth: MiddlewareFn<GraphqlContext> = async ({ context }, next) => {
  if (!context.userId) {
    throw new UnauthenticatedError()
  }

  return next()
}
