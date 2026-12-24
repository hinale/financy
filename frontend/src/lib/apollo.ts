import { ApolloClient, HttpLink, InMemoryCache } from '@apollo/client'
import { env } from '@/env'

const httpLink = new HttpLink({
  uri: env.backendUrl,
})

export const apolloClient = new ApolloClient({
  link: httpLink,
  cache: new InMemoryCache(),
})
