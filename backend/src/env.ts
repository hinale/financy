import 'dotenv/config'
import { InvalidEnvironmentVariableError } from './errors/invalid-environment-variable.error.js'
import { MissingEnvironmentVariableError } from './errors/missing-environment-variable.error.js'

const DEFAULT_PORT = 4000

function requireEnv(variableName: string): string {
  const value = process.env[variableName]

  if (!value) {
    throw new MissingEnvironmentVariableError(variableName)
  }

  return value
}

function readPort(): number {
  const rawPort = process.env.PORT

  if (!rawPort) {
    return DEFAULT_PORT
  }

  const port = Number(rawPort)

  if (!Number.isInteger(port) || port <= 0) {
    throw new InvalidEnvironmentVariableError('PORT', 'must be a positive integer')
  }

  return port
}

export const env = {
  jwtSecret: requireEnv('JWT_SECRET'),
  databaseUrl: requireEnv('DATABASE_URL'),
  corsOrigin: requireEnv('CORS_ORIGIN'),
  port: readPort(),
}
