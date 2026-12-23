export class MissingEnvironmentVariableError extends Error {
  constructor(variableName: string) {
    super(`Missing required environment variable: ${variableName}`)
    this.name = 'MissingEnvironmentVariableError'
  }
}
