import { GraphQLError } from 'graphql'

export class ConflictError extends GraphQLError {
  constructor(message: string) {
    super(message, {
      extensions: { code: 'CONFLICT' },
    })
    this.name = 'ConflictError'
  }
}
