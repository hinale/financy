import 'reflect-metadata'
import { ApolloServer } from '@apollo/server'
import { expressMiddleware } from '@as-integrations/express5'
import cors from 'cors'
import express from 'express'
import { buildSchema } from 'type-graphql'
import { env } from './env.js'
import { ServerBootstrapError } from './errors/server-bootstrap.error.js'
import {
  buildContext,
  type GraphqlContext,
} from './graphql/context/index.js'
import { logger } from './logger.js'
import { AuthResolver } from './resolvers/auth.resolver.js'
import { CategoryResolver } from './resolvers/category.resolver.js'
import { HealthResolver } from './resolvers/health.resolver.js'
import { TransactionResolver } from './resolvers/transaction.resolver.js'

const GRAPHQL_PATH = '/graphql'

function toBootstrapError(error: unknown): ServerBootstrapError {
  if (error instanceof ServerBootstrapError) {
    return error
  }

  if (error instanceof Error) {
    return new ServerBootstrapError(error.message)
  }

  return new ServerBootstrapError('Unknown bootstrap failure')
}

function listen(app: express.Express, port: number): Promise<void> {
  return new Promise((resolve, reject) => {
    const httpServer = app.listen(port)

    httpServer.once('listening', () => {
      resolve()
    })

    httpServer.once('error', reject)
  })
}

async function bootstrap(): Promise<void> {
  const app = express()

  app.use(
    cors({
      origin: env.corsOrigin,
      credentials: true,
    }),
  )

  const schema = await buildSchema({
    resolvers: [
      HealthResolver,
      AuthResolver,
      CategoryResolver,
      TransactionResolver,
    ],
    validate: true,
  })

  const server = new ApolloServer<GraphqlContext>({
    schema,
  })

  await server.start()

  app.use(
    GRAPHQL_PATH,
    express.json(),
    expressMiddleware(server, {
      context: buildContext,
    }),
  )

  await listen(app, env.port)

  logger.info('GraphQL server started', {
    port: env.port,
    path: GRAPHQL_PATH,
  })
}

try {
  await bootstrap()
} catch (error: unknown) {
  const bootstrapError = toBootstrapError(error)

  logger.error(bootstrapError.message, {
    errorName: bootstrapError.name,
  })
  process.exitCode = 1
}
