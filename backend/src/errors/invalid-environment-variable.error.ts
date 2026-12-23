export class InvalidEnvironmentVariableError extends Error {
  constructor(variableName: string, reason: string) {
    super(`Invalid environment variable ${variableName}: ${reason}`)
    this.name = 'InvalidEnvironmentVariableError'
  }
}
