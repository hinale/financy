import { GraphQLError } from 'graphql'

export class BadUserInputError extends GraphQLError {
  constructor(message: string) {
    super(message, {
      extensions: { code: 'BAD_USER_INPUT' },
    })
    this.name = 'BadUserInputError'
  }
}
