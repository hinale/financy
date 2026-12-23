export class ServerBootstrapError extends Error {
  constructor(reason: string) {
    super(`Failed to start GraphQL server: ${reason}`)
    this.name = 'ServerBootstrapError'
  }
}
