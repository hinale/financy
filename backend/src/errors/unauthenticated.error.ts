import { GraphQLError } from 'graphql'

export class UnauthenticatedError extends GraphQLError {
  constructor() {
    super('Authentication required', {
      extensions: { code: 'UNAUTHENTICATED' },
    })
    this.name = 'UnauthenticatedError'
  }
}
