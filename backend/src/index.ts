import 'reflect-metadata'
import { ApolloServer } from '@apollo/server'
import { expressMiddleware } from '@as-integrations/express5'
import cors from 'cors'
import express from 'express'
import { buildSchema } from 'type-graphql'
import { env } from './env.js'
import { HealthResolver } from './resolvers/health.resolver.js'

async function bootstrap(): Promise<void> {
  const app = express()

  app.use(
    cors({
      origin: env.corsOrigin,
      credentials: true,
    }),
  )

  const schema = await buildSchema({
    resolvers: [HealthResolver],
    validate: false,
  })

  const server = new ApolloServer({
    schema,
  })

  await server.start()

  app.use('/graphql', express.json(), expressMiddleware(server))

  app.listen(env.port)
}

await bootstrap()
