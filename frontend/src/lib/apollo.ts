import { ApolloClient, ApolloLink, HttpLink, InMemoryCache } from '@apollo/client'
import { SetContextLink } from '@apollo/client/link/context'
import { ErrorLink } from '@apollo/client/link/error'
import { env } from '@/env'
import { GRAPHQL_ERROR_CODE, hasGraphqlErrorCode } from '@/lib/graphql-error'
import { notifySessionExpired, signOut } from '@/lib/session'
import { useAuthStore } from '@/stores/auth'

const httpLink = new HttpLink({
  uri: env.backendUrl,
})

const authLink = new SetContextLink((previousContext) => {
  const { token } = useAuthStore.getState()

  if (!token) {
    return {}
  }

  return {
    headers: {
      ...previousContext.headers,
      authorization: `Bearer ${token}`,
    },
  }
})

const expiredSessionLink = new ErrorLink(({ error }) => {
  const isUnauthenticated = hasGraphqlErrorCode(error, GRAPHQL_ERROR_CODE.UNAUTHENTICATED)
  const hasSession = useAuthStore.getState().token !== null

  if (!isUnauthenticated || !hasSession) {
    return
  }

  void signOut(apolloClient)
  notifySessionExpired()
})

export const apolloClient = new ApolloClient({
  link: ApolloLink.from([expiredSessionLink, authLink, httpLink]),
  cache: new InMemoryCache(),
})
