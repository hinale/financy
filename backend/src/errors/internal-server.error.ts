import { GraphQLError } from 'graphql'

export class InternalServerError extends GraphQLError {
  constructor(message: string) {
    super(message, {
      extensions: { code: 'INTERNAL_SERVER_ERROR' },
    })
    this.name = 'InternalServerError'
  }
}
